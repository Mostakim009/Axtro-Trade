import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface FfEvent {
  title?: string;
  country?: string;
  date?: string;
  time?: string;
  impact?: string;
  forecast?: string;
  previous?: string;
  actual?: string;
}

function normalizeImpact(rawImpact?: string): 'HIGH' | 'MEDIUM' | 'LOW' {
  const val = (rawImpact || '').trim().toUpperCase();
  if (val === 'HIGH' || val === 'RED') return 'HIGH';
  if (val === 'MEDIUM' || val === 'ORANGE') return 'MEDIUM';
  return 'LOW';
}

function parseEventDateTime(dateStr?: string, timeStr?: string): {
  dateIso: string;
  utcIso: string;
  displayTime: string;
  sortKey: string;
} {
  const now = new Date();
  const fallbackDate = now.toISOString().slice(0, 10);

  if (!dateStr) {
    return {
      dateIso: fallbackDate,
      utcIso: now.toISOString(),
      displayTime: 'Tentative',
      sortKey: '99:99',
    };
  }

  const trimmedDate = dateStr.trim();
  const rawTime = (timeStr || '').trim().toLowerCase();

  // Case 1: Forex Factory JSON ISO datetime string (e.g. "2026-12-02T08:30:00-05:00" or "...Z")
  if (trimmedDate.includes('T')) {
    const parsed = new Date(trimmedDate);
    if (!Number.isNaN(parsed.getTime())) {
      const utcIso = parsed.toISOString();
      const dateIso = utcIso.slice(0, 10);
      const hh = String(parsed.getUTCHours()).padStart(2, '0');
      const mm = String(parsed.getUTCMinutes()).padStart(2, '0');

      if (rawTime.includes('all day')) {
        return { dateIso, utcIso, displayTime: 'All Day', sortKey: '00:00' };
      }
      if (rawTime.includes('tentative')) {
        return { dateIso, utcIso, displayTime: 'Tentative', sortKey: '23:59' };
      }

      const hhmm = `${hh}:${mm}`;
      return {
        dateIso,
        utcIso,
        displayTime: `${hhmm} UTC`,
        sortKey: hhmm,
      };
    }
  }

  // Case 2: Separate date ("2026-12-02") and time ("8:30am" / "14:30")
  const dateOnlyMatch = trimmedDate.match(/^(\d{4}-\d{2}-\d{2})/);
  const dateIso = dateOnlyMatch
    ? dateOnlyMatch[1]
    : !Number.isNaN(new Date(trimmedDate).getTime())
      ? new Date(trimmedDate).toISOString().slice(0, 10)
      : fallbackDate;

  if (rawTime.includes('all day')) {
    return {
      dateIso,
      utcIso: `${dateIso}T00:00:00.000Z`,
      displayTime: 'All Day',
      sortKey: '00:00',
    };
  }

  if (rawTime.includes('tentative') || !rawTime) {
    return {
      dateIso,
      utcIso: `${dateIso}T23:59:00.000Z`,
      displayTime: 'Tentative',
      sortKey: '23:59',
    };
  }

  const timeMatch = rawTime.match(/(\d{1,2}):(\d{2})(?:\s*(am|pm))?/i);
  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    const minutes = timeMatch[2];
    const period = timeMatch[3]?.toLowerCase();

    if (period === 'pm' && hours < 12) hours += 12;
    if (period === 'am' && hours === 12) hours = 0;

    const hhmm = `${String(hours).padStart(2, '0')}:${minutes}`;
    return {
      dateIso,
      utcIso: `${dateIso}T${hhmm}:00.000Z`,
      displayTime: `${hhmm} UTC`,
      sortKey: hhmm,
    };
  }

  return {
    dateIso,
    utcIso: `${dateIso}T12:00:00.000Z`,
    displayTime: timeStr?.trim() || 'Tentative',
    sortKey: '12:00',
  };
}

Deno.serve(async (_req) => {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: 'Missing Supabase environment variables' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const ffResponse = await fetch('https://nfs.faireconomy.media/ff_calendar_thisweek.json', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });

    if (!ffResponse.ok) {
      return new Response(
        JSON.stringify({ error: `Failed to fetch Forex Factory feed: ${ffResponse.status}` }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const rawEvents: FfEvent[] = await ffResponse.json();
    const allEvents = Array.isArray(rawEvents) ? rawEvents : [];

    // Include UTC today and BD (+06:00) today so overnight/early session events stay visible
    const nowUtc = new Date();
    const utcToday = nowUtc.toISOString().slice(0, 10);
    const bdToday = new Date(nowUtc.getTime() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const validDates = new Set([utcToday, bdToday]);

    const rows = allEvents
      .map((ev, index) => {
        const impact = normalizeImpact(ev.impact);
        if (impact !== 'HIGH' && impact !== 'MEDIUM') return null;

        const parsed = parseEventDateTime(ev.date, ev.time);
        if (!validDates.has(parsed.dateIso)) return null;

        const currency = (ev.country || 'USD').trim().toUpperCase();
        const title = (ev.title || 'Economic Event').trim();

        const safeId =
          `${parsed.dateIso}-${currency}-${title}`
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 80) || `ev-${index}`;

        return {
          id: safeId,
          event_time_utc: parsed.utcIso,
          display_time: parsed.displayTime,
          currency,
          impact,
          title,
          actual: ev.actual && ev.actual.trim() !== '' ? ev.actual.trim() : null,
          forecast: ev.forecast && ev.forecast.trim() !== '' ? ev.forecast.trim() : null,
          previous: ev.previous && ev.previous.trim() !== '' ? ev.previous.trim() : null,
          updated_at: new Date().toISOString(),
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Clean stale rows from older days or broken TBD entries
    await supabase.from('economic_news').delete().eq('display_time', 'TBD UTC');

    if (rows.length > 0) {
      const { error } = await supabase
        .from('economic_news')
        .upsert(rows, { onConflict: 'id' });

      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        dates: Array.from(validDates),
        syncedCount: rows.length,
        preview: rows.slice(0, 6).map((r) => ({
          time: r.display_time,
          currency: r.currency,
          impact: r.impact,
          title: r.title,
        })),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
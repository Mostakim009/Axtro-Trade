import { useEffect, useState } from 'react';
import { Clock, Globe, Sun, Moon, Sunrise, Sunset } from 'lucide-react';

interface Session {
  name: string;
  startUTC: number;
  endUTC: number;
  color: string;
  glow: string;
  icon: typeof Sun;
}

const SESSIONS: Session[] = [
  { name: 'Sydney', startUTC: 21, endUTC: 6, color: 'text-purple-400', glow: 'shadow-purple-500/30', icon: Moon },
  { name: 'Tokyo', startUTC: 0, endUTC: 9, color: 'text-red-400', glow: 'shadow-red-500/30', icon: Sunrise },
  { name: 'London', startUTC: 7, endUTC: 16, color: 'text-cyan-400', glow: 'shadow-cyan-500/30', icon: Sun },
  { name: 'New York', startUTC: 12, endUTC: 21, color: 'text-emerald-400', glow: 'shadow-emerald-500/30', icon: Sunset },
];

const UTC_OFFSETS = [
  { label: 'UTC-12:00', value: -12 },
  { label: 'UTC-11:00', value: -11 },
  { label: 'UTC-10:00', value: -10 },
  { label: 'UTC-09:00', value: -9 },
  { label: 'UTC-08:00', value: -8 },
  { label: 'UTC-07:00', value: -7 },
  { label: 'UTC-06:00', value: -6 },
  { label: 'UTC-05:00', value: -5 },
  { label: 'UTC-04:00', value: -4 },
  { label: 'UTC-03:00', value: -3 },
  { label: 'UTC-02:00', value: -2 },
  { label: 'UTC-01:00', value: -1 },
  { label: 'UTC+00:00', value: 0 },
  { label: 'UTC+01:00', value: 1 },
  { label: 'UTC+02:00', value: 2 },
  { label: 'UTC+03:00', value: 3 },
  { label: 'UTC+04:00', value: 4 },
  { label: 'UTC+05:00', value: 5 },
  { label: 'UTC+05:30', value: 5.5 },
  { label: 'UTC+06:00', value: 6 },
  { label: 'UTC+07:00', value: 7 },
  { label: 'UTC+08:00', value: 8 },
  { label: 'UTC+09:00', value: 9 },
  { label: 'UTC+09:30', value: 9.5 },
  { label: 'UTC+10:00', value: 10 },
  { label: 'UTC+11:00', value: 11 },
  { label: 'UTC+12:00', value: 12 },
  { label: 'UTC+13:00', value: 13 },
  { label: 'UTC+14:00', value: 14 },
];

function isSessionActive(session: Session, utcHour: number): boolean {
  if (session.startUTC < session.endUTC) {
    return utcHour >= session.startUTC && utcHour < session.endUTC;
  }
  return utcHour >= session.startUTC || utcHour < session.endUTC;
}

function formatHour(hour: number): string {
  const h = Math.floor(hour) % 24;
  const m = hour % 1 !== 0 ? '30' : '00';
  return `${String(h).padStart(2, '0')}:${m}`;
}

function convertUTCToOffset(utcHour: number, offset: number): number {
  const local = utcHour + offset;
  return ((local % 24) + 24) % 24;
}

export default function MarketSessionClock() {
  const [utcTime, setUtcTime] = useState(new Date());
  const [selectedOffset, setSelectedOffset] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setUtcTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const utcHours =
    utcTime.getUTCHours() +
    utcTime.getUTCMinutes() / 60 +
    utcTime.getUTCSeconds() / 3600;

  const localHours = convertUTCToOffset(utcHours, selectedOffset);
  const activeSessions = SESSIONS.filter((s) => isSessionActive(s, utcHours));
  const isOverlaps = activeSessions.length > 1;

  const offsetLabel = UTC_OFFSETS.find((o) => o.value === selectedOffset)?.label || 'UTC+00:00';

  const localTimeStr = new Date(
    utcTime.getTime() + selectedOffset * 3600000
  ).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'UTC',
  });

  return (
    <div className="bg-gradient-to-b from-slate-900/60 to-slate-900/30 rounded-2xl border border-slate-800 p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
          <Globe className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-white font-bold text-base">Market Session Clock</h3>
          <p className="text-slate-500 text-xs">Live trading sessions in your timezone</p>
        </div>
      </div>

      {/* Time display */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 text-center">
          <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1">UTC Time</p>
          <p className="text-white font-mono font-bold text-2xl tracking-tight">
            {utcTime.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'UTC' })}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-b from-cyan-500/10 to-slate-950/50 border border-cyan-500/20 text-center">
          <p className="text-cyan-400 text-[10px] uppercase tracking-wider mb-1">{offsetLabel}</p>
          <p className="text-white font-mono font-bold text-2xl tracking-tight">{localTimeStr}</p>
        </div>
      </div>

      {/* UTC offset selector */}
      <div className="mb-5">
        <label className="flex items-center gap-2 text-slate-400 text-xs mb-2">
          <Clock className="w-3.5 h-3.5" />
          Select your UTC timezone
        </label>
        <select
          value={selectedOffset}
          onChange={(e) => setSelectedOffset(parseFloat(e.target.value))}
          className="w-full px-3.5 py-3 rounded-xl bg-slate-950/60 border border-slate-700 text-white text-sm font-medium focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all cursor-pointer"
        >
          {UTC_OFFSETS.map((tz) => (
            <option key={tz.value} value={tz.value} className="bg-slate-900">
              {tz.label}
            </option>
          ))}
        </select>
      </div>

      {/* Sessions */}
      <div className="space-y-2.5 flex-1">
        {SESSIONS.map((session) => {
          const isActive = isSessionActive(session, utcHours);
          const Icon = session.icon;
          const localStart = convertUTCToOffset(session.startUTC, selectedOffset);
          const localEnd = convertUTCToOffset(session.endUTC, selectedOffset);

          return (
            <div
              key={session.name}
              className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all ${
                isActive
                  ? `bg-slate-950/60 border-slate-700 shadow-lg ${session.glow}`
                  : 'bg-slate-950/30 border-slate-800'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive ? `bg-slate-800 ${session.color}` : 'bg-slate-800/50 text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className={`font-semibold text-sm ${isActive ? session.color : 'text-slate-400'}`}>
                    {session.name}
                  </p>
                  {isActive && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      OPEN
                    </span>
                  )}
                </div>
                <p className="text-slate-500 text-xs font-mono">
                  {formatHour(localStart)} — {formatHour(localEnd)}
                </p>
              </div>
              {/* Activity bar */}
              <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden shrink-0">
                <div
                  className={`h-full rounded-full transition-all ${
                    isActive ? `${session.color.replace('text-', 'bg-')} animate-pulse` : 'bg-slate-700'
                  }`}
                  style={{ width: isActive ? '100%' : '0%' }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Overlap indicator */}
      {isOverlaps && (
        <div className="mt-4 flex items-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <p className="text-emerald-300 text-xs font-medium">
            {activeSessions.length} sessions overlapping — High liquidity & volatility window
          </p>
        </div>
      )}
    </div>
  );
}

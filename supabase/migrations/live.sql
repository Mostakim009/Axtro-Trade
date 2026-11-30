CREATE TABLE public.live_status (
  id INT PRIMARY KEY DEFAULT 1,
  is_live BOOLEAN NOT NULL DEFAULT false,
  youtube_url TEXT NOT NULL DEFAULT '',
  title TEXT DEFAULT 'Live Market Analysis & Trading Session',
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ডিফল্ট একটি রো যুক্ত করা
INSERT INTO public.live_status (id, is_live, youtube_url, title)
VALUES (1, false, '', 'Live Market Analysis & Trading Session')
ON CONFLICT (id) DO NOTHING;

-- RLS চালু ও রিড/আপডেট পারমিশন
ALTER TABLE public.live_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read live status"
ON public.live_status FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can update live status"
ON public.live_status FOR UPDATE
USING (auth.role() = 'authenticated');
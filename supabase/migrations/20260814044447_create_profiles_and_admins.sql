/*
# Create profiles and admins tables for Trading By Mostakim

## Overview
This migration sets up the core data model for the Trading By Mostakim platform:
- A `profiles` table storing user registration submissions (traders who opened broker accounts).
- An `admins` table listing admin email addresses for admin panel access control.
- A SECURITY DEFINER function `is_admin()` used in RLS policies to grant admins full access.

## New Tables

### `admins`
- `id` (uuid, primary key)
- `email` (text, unique, not null) — the email address that has admin privileges
- `created_at` (timestamptz)

### `profiles`
- `id` (uuid, primary key, references auth.users ON DELETE CASCADE) — linked to the user's auth account
- `full_name` (text, not null) — user's full name
- `telegram_id` (text) — user's Telegram handle/ID
- `tradingview_username` (text) — TradingView username for indicator access
- `broker` (text, not null) — 'Exness' or 'Quotex'
- `broker_uid` (text, not null) — broker account ID / UID
- `status` (text, not null, default 'Pending') — 'Pending' or 'Approved'
- `trade_volume` (numeric, default 0) — total trade volume (lots), admin-updated
- `commission_rate` (numeric, default 0) — commission rate per lot in USD, admin-updated
- `cashback_balance` (numeric, default 0) — calculated cashback = trade_volume * commission_rate
- `indicator_access` (boolean, default false) — TradingView Pine Script access status
- `created_at` (timestamptz, default now())

## Security
- RLS enabled on both `admins` and `profiles`.
- `is_admin()` SECURITY DEFINER function checks if the current user's email exists in the admins table.
- `profiles` SELECT: users can read their own row; admins can read all rows.
- `profiles` INSERT: users can insert their own row (user_id defaults to auth.uid()).
- `profiles` UPDATE: users can update their own row; admins can update any row (for cashback/volume management).
- `profiles` DELETE: admins only.
- `admins` SELECT: admins only (so regular users cannot enumerate admin emails).

## Important Notes
1. A default admin email `admin@tradingbymostakim.com` is inserted. The site owner should register with this email to access the admin panel. This can be changed later.
2. The `cashback_balance` is updated by the admin via an UPDATE; the frontend displays it read-only to users.
3. `indicator_access` is toggled by the admin when approving a user.
*/

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Default admin email — the site owner registers with this email
INSERT INTO admins (email) VALUES ('admin@tradingbymostakim.com')
ON CONFLICT (email) DO NOTHING;

-- is_admin() SECURITY DEFINER function
-- Checks if the current authenticated user's email is in the admins table.
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admins
    WHERE admins.email = (
      SELECT email FROM auth.users WHERE auth.users.id = auth.uid()
    )
  );
$$;

-- Grant execute on is_admin to authenticated users
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;

-- Admins table policies: only admins can read
DROP POLICY IF EXISTS "admins_select_by_admin" ON admins;
CREATE POLICY "admins_select_by_admin"
ON admins FOR SELECT
TO authenticated
USING (is_admin());

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  telegram_id text,
  tradingview_username text,
  broker text NOT NULL CHECK (broker IN ('Exness', 'Quotex')),
  broker_uid text NOT NULL,
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved')),
  trade_volume numeric NOT NULL DEFAULT 0,
  commission_rate numeric NOT NULL DEFAULT 0,
  cashback_balance numeric NOT NULL DEFAULT 0,
  indicator_access boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- profiles SELECT: own row or admin
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON profiles;
CREATE POLICY "profiles_select_own_or_admin"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id OR is_admin());

-- profiles INSERT: only own row
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- profiles UPDATE: own row or admin
DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON profiles;
CREATE POLICY "profiles_update_own_or_admin"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id OR is_admin())
WITH CHECK (auth.uid() = id OR is_admin());

-- profiles DELETE: admin only
DROP POLICY IF EXISTS "profiles_delete_admin" ON profiles;
CREATE POLICY "profiles_delete_admin"
ON profiles FOR DELETE
TO authenticated
USING (is_admin());

-- Index for faster admin queries
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at DESC);

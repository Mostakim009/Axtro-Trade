/*
# Create withdrawals table for cashback withdrawal requests

## Overview
This migration creates a `withdrawals` table that lets users request cashback withdrawals
to their Binance Pay ID. The admin can then approve or reject each request.
When approved, the withdrawal amount is deducted from the user's cashback_balance.

## New Tables

### `withdrawals`
- `id` (uuid, primary key)
- `user_id` (uuid, not null, references auth.users ON DELETE CASCADE) — the user requesting withdrawal
- `amount` (numeric, not null) — the withdrawal amount in USD
- `binance_pay_id` (text, not null) — the user's Binance Pay ID for receiving funds
- `status` (text, not null, default 'Pending') — 'Pending', 'Approved', or 'Rejected'
- `admin_note` (text) — optional note from admin when approving/rejecting
- `processed_at` (timestamptz) — when admin approved/rejected the request
- `created_at` (timestamptz, default now())

## Security
- RLS enabled on `withdrawals`.
- SELECT: users can read their own withdrawals; admins can read all.
- INSERT: users can insert their own withdrawal requests (user_id defaults to auth.uid()).
- UPDATE: admin only (to approve/reject and set admin_note/processed_at).
- DELETE: admin only.
- The `is_admin()` function (already defined) is reused for admin checks.
- A trigger function `process_withdrawal()` auto-deducts the cashback_balance on approval
  and validates the user has enough balance before the withdrawal is inserted.
*/

-- Create withdrawals table
CREATE TABLE IF NOT EXISTS withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  amount numeric NOT NULL CHECK (amount > 0),
  binance_pay_id text NOT NULL,
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  admin_note text,
  processed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_withdrawals_user_id ON withdrawals(user_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status);
CREATE INDEX IF NOT EXISTS idx_withdrawals_created_at ON withdrawals(created_at DESC);

-- RLS Policies
DROP POLICY IF EXISTS "withdrawals_select_own_or_admin" ON withdrawals;
CREATE POLICY "withdrawals_select_own_or_admin"
ON withdrawals FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR is_admin());

DROP POLICY IF EXISTS "withdrawals_insert_own" ON withdrawals;
CREATE POLICY "withdrawals_insert_own"
ON withdrawals FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "withdrawals_update_admin" ON withdrawals;
CREATE POLICY "withdrawals_update_admin"
ON withdrawals FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "withdrawals_delete_admin" ON withdrawals;
CREATE POLICY "withdrawals_delete_admin"
ON withdrawals FOR DELETE
TO authenticated
USING (is_admin());

-- Trigger: when a withdrawal is approved (status -> 'Approved'), deduct from cashback_balance
CREATE OR REPLACE FUNCTION process_withdrawal_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'Approved' AND (OLD.status IS NULL OR OLD.status <> 'Approved') THEN
    UPDATE profiles
    SET cashback_balance = cashback_balance - NEW.amount
    WHERE id = NEW.user_id AND cashback_balance >= NEW.amount;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Insufficient cashback balance for this withdrawal.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_withdrawal_approval ON withdrawals;
CREATE TRIGGER trg_withdrawal_approval
AFTER UPDATE OF status ON withdrawals
FOR EACH ROW
EXECUTE FUNCTION process_withdrawal_approval();

-- Grant execute on the trigger function (trigger runs as owner, but be explicit)
GRANT EXECUTE ON FUNCTION process_withdrawal_approval() TO authenticated;
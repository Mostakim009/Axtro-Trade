/*
# Update profiles status check constraint: 'Approved' -> 'Active'

## Overview
Changes the allowed status values on the `profiles` table from 'Pending'/'Approved'
to 'Pending'/'Active' to match the admin panel terminology.

## Changes
1. Drop the existing check constraint on `profiles.status`.
2. Add a new check constraint allowing 'Pending' and 'Active'.
3. Update any existing rows with status 'Approved' to 'Active' (idempotent).

## Security
No RLS policy changes — existing policies remain valid.
*/

-- Migrate any existing 'Approved' rows to 'Active'
UPDATE profiles SET status = 'Active' WHERE status = 'Approved';

-- Replace the check constraint
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_status_check;

ALTER TABLE profiles ADD CONSTRAINT profiles_status_check
  CHECK (status IN ('Pending', 'Active'));

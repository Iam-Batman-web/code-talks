-- Fix for RLS recursion error on room_members
-- Run this in your Supabase SQL editor
-- It relaxes the SELECT policy so leaving a room works correctly.

-- Remove the old policy that referenced room_members inside itself,
-- which caused "infinite recursion detected in policy for relation \"room_members\""
DROP POLICY IF EXISTS "Members can view room members" ON room_members;

-- New simpler policy:
-- Any authenticated user can view room_members rows.
-- (Safe enough for this demo app and avoids recursion.)
CREATE POLICY "Authenticated users can view room members"
  ON room_members FOR SELECT
  USING (auth.role() = 'authenticated');


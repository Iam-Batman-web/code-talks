-- Fix for RLS error when creating private rooms
-- The previous policy didn't allow hosts to view their own private rooms before joining
-- Run this in your Supabase SQL Editor

DROP POLICY IF EXISTS "Public rooms are viewable by everyone" ON rooms;

CREATE POLICY "Public rooms are viewable by everyone" 
    ON rooms FOR SELECT 
    USING (
        is_private = false 
        OR auth.uid() = host_id     -- ALLOW HOST TO VIEW
        OR auth.uid() IN (
            SELECT user_id FROM room_members WHERE room_id = rooms.id
        )
    );

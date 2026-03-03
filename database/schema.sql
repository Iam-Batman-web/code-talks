-- database/schema.sql
-- Complete database schema for CodeTalks platform
-- Run this in your Supabase SQL editor to set up all tables
-- This creates the entire database structure with proper relationships and security

-- Enable UUID extension for generating unique IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- ============================================
-- Stores user profile information (extends Supabase auth.users)
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    bio TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add index for faster username lookups
CREATE INDEX idx_profiles_username ON profiles(username);

-- Enable Row Level Security (RLS) for data protection
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Define who can read/write profile data
-- Anyone can view profiles
CREATE POLICY "Profiles are viewable by everyone" 
    ON profiles FOR SELECT 
    USING (true);

-- Users can only update their own profile
CREATE POLICY "Users can update own profile" 
    ON profiles FOR UPDATE 
    USING (auth.uid() = id);

-- Users can insert their own profile on signup
CREATE POLICY "Users can insert own profile" 
    ON profiles FOR INSERT 
    WITH CHECK (auth.uid() = id);

-- ============================================
-- ROOMS TABLE
-- ============================================
-- Stores programming language-specific chat rooms
CREATE TABLE rooms (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    language TEXT NOT NULL, -- Programming language (Python, JavaScript, Java, etc.)
    is_private BOOLEAN DEFAULT false,
    access_code TEXT, -- Required for joining private rooms
    host_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    message_count INTEGER DEFAULT 0, -- Track total messages
    member_count INTEGER DEFAULT 1 -- Track active members
);

-- Indexes for faster queries and filtering
CREATE INDEX idx_rooms_language ON rooms(language);
CREATE INDEX idx_rooms_host ON rooms(host_id);
CREATE INDEX idx_rooms_private ON rooms(is_private);

-- Enable Row Level Security
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Control room visibility and access
-- Public rooms visible to all, private rooms only to members
CREATE POLICY "Public rooms are viewable by everyone" 
    ON rooms FOR SELECT 
    USING (
        is_private = false 
        OR auth.uid() = host_id
        OR auth.uid() IN (
            SELECT user_id FROM room_members WHERE room_id = rooms.id
        )
    );

-- Users can create rooms
CREATE POLICY "Users can create rooms" 
    ON rooms FOR INSERT 
    WITH CHECK (auth.uid() = host_id);

-- Only hosts can update their rooms
CREATE POLICY "Hosts can update their rooms" 
    ON rooms FOR UPDATE 
    USING (auth.uid() = host_id);

-- Only hosts can delete their rooms
CREATE POLICY "Hosts can delete their rooms" 
    ON rooms FOR DELETE 
    USING (auth.uid() = host_id);

-- ============================================
-- ROOM MEMBERS TABLE
-- ============================================
-- Tracks which users are members of which rooms
CREATE TABLE room_members (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    room_id UUID REFERENCES rooms(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    is_online BOOLEAN DEFAULT true,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_id, user_id) -- Prevent duplicate memberships
);

-- Indexes for efficient member queries
CREATE INDEX idx_room_members_room ON room_members(room_id);
CREATE INDEX idx_room_members_user ON room_members(user_id);
CREATE INDEX idx_room_members_online ON room_members(is_online);

-- Enable Row Level Security
ALTER TABLE room_members ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Control member visibility
-- Members can view other members in rooms they're part of
CREATE POLICY "Members can view room members" 
    ON room_members FOR SELECT 
    USING (
        room_id IN (
            SELECT room_id FROM room_members WHERE user_id = auth.uid()
        )
    );

-- Users can join rooms
CREATE POLICY "Users can join rooms" 
    ON room_members FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

-- Users can leave rooms, hosts can remove members
CREATE POLICY "Users can leave rooms" 
    ON room_members FOR DELETE 
    USING (
        auth.uid() = user_id 
        OR room_id IN (
            SELECT id FROM rooms WHERE host_id = auth.uid()
        )
    );

-- Users can update their online status
CREATE POLICY "Users can update their membership status" 
    ON room_members FOR UPDATE 
    USING (auth.uid() = user_id);

-- ============================================
-- MESSAGES TABLE
-- ============================================
-- Stores all chat messages with moderation support
CREATE TABLE messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    room_id UUID REFERENCES rooms(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    is_code BOOLEAN DEFAULT false, -- Flag for code block messages
    code_language TEXT, -- For syntax highlighting (python, javascript, etc.)
    is_deleted BOOLEAN DEFAULT false,
    is_moderated BOOLEAN DEFAULT false, -- Flagged by AI moderation
    moderation_reason TEXT, -- Why the message was flagged
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for efficient message retrieval
CREATE INDEX idx_messages_room ON messages(room_id);
CREATE INDEX idx_messages_user ON messages(user_id);
CREATE INDEX idx_messages_created ON messages(created_at DESC);

-- Enable Row Level Security
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Control message access
-- Members can view messages in rooms they've joined
CREATE POLICY "Members can view messages" 
    ON messages FOR SELECT 
    USING (
        room_id IN (
            SELECT room_id FROM room_members WHERE user_id = auth.uid()
        )
    );

-- Members can send messages in their rooms
CREATE POLICY "Members can send messages" 
    ON messages FOR INSERT 
    WITH CHECK (
        auth.uid() = user_id 
        AND room_id IN (
            SELECT room_id FROM room_members WHERE user_id = auth.uid()
        )
    );

-- Users can delete own messages, hosts can delete any message in their room
CREATE POLICY "Users can delete own messages or hosts can delete any" 
    ON messages FOR DELETE 
    USING (
        auth.uid() = user_id 
        OR room_id IN (
            SELECT id FROM rooms WHERE host_id = auth.uid()
        )
    );

-- Users can update (edit) their own messages
CREATE POLICY "Users can update own messages" 
    ON messages FOR UPDATE 
    USING (auth.uid() = user_id);

-- ============================================
-- MODERATION LOGS TABLE
-- ============================================
-- Tracks AI moderation actions for transparency and review
CREATE TABLE moderation_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
    room_id UUID REFERENCES rooms(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    action TEXT NOT NULL, -- 'warning', 'delete', 'mute', 'kick', 'ban'
    reason TEXT NOT NULL, -- Why action was taken
    severity TEXT NOT NULL, -- 'low', 'medium', 'high', 'critical'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for moderation tracking
CREATE INDEX idx_moderation_room ON moderation_logs(room_id);
CREATE INDEX idx_moderation_user ON moderation_logs(user_id);
CREATE INDEX idx_moderation_created ON moderation_logs(created_at DESC);

-- Enable Row Level Security
ALTER TABLE moderation_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Only hosts can view moderation logs for their rooms
CREATE POLICY "Hosts can view moderation logs" 
    ON moderation_logs FOR SELECT 
    USING (
        room_id IN (
            SELECT id FROM rooms WHERE host_id = auth.uid()
        )
    );

-- System can insert moderation logs
CREATE POLICY "System can insert moderation logs" 
    ON moderation_logs FOR INSERT 
    WITH CHECK (true);

-- ============================================
-- PINNED MESSAGES TABLE
-- ============================================
-- Stores important messages pinned by hosts
CREATE TABLE pinned_messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    room_id UUID REFERENCES rooms(id) ON DELETE CASCADE NOT NULL,
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE NOT NULL,
    pinned_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    pinned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_id, message_id) -- Prevent duplicate pins
);

-- Index for quick pinned message retrieval
CREATE INDEX idx_pinned_room ON pinned_messages(room_id);

-- Enable Row Level Security
ALTER TABLE pinned_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Members can view pinned messages
CREATE POLICY "Members can view pinned messages" 
    ON pinned_messages FOR SELECT 
    USING (
        room_id IN (
            SELECT room_id FROM room_members WHERE user_id = auth.uid()
        )
    );

-- Only hosts can pin/unpin messages
CREATE POLICY "Hosts can manage pinned messages" 
    ON pinned_messages FOR ALL 
    USING (
        room_id IN (
            SELECT id FROM rooms WHERE host_id = auth.uid()
        )
    );

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function: Automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply update trigger to relevant tables
CREATE TRIGGER update_profiles_updated_at 
    BEFORE UPDATE ON profiles
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at 
    BEFORE UPDATE ON rooms
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_messages_updated_at 
    BEFORE UPDATE ON messages
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Function: Automatically create profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, username)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1))
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: Create profile on user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW 
    EXECUTE FUNCTION public.handle_new_user();

-- Function: Update room message count
CREATE OR REPLACE FUNCTION update_room_message_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE rooms 
        SET message_count = message_count + 1 
        WHERE id = NEW.room_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE rooms 
        SET message_count = message_count - 1 
        WHERE id = OLD.room_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Update message count on insert/delete
CREATE TRIGGER update_message_count
    AFTER INSERT OR DELETE ON messages
    FOR EACH ROW 
    EXECUTE FUNCTION update_room_message_count();

-- Function: Update room member count
CREATE OR REPLACE FUNCTION update_room_member_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE rooms 
        SET member_count = member_count + 1 
        WHERE id = NEW.room_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE rooms 
        SET member_count = member_count - 1 
        WHERE id = OLD.room_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Update member count on join/leave
CREATE TRIGGER update_member_count
    AFTER INSERT OR DELETE ON room_members
    FOR EACH ROW 
    EXECUTE FUNCTION update_room_member_count();

-- ============================================
-- REALTIME SUBSCRIPTIONS
-- ============================================
-- Enable realtime for tables that need live updates

-- Enable realtime for messages (live chat)
ALTER PUBLICATION supabase_realtime ADD TABLE messages;

-- Enable realtime for room members (online status)
ALTER PUBLICATION supabase_realtime ADD TABLE room_members;

-- Enable realtime for rooms (room updates)
ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
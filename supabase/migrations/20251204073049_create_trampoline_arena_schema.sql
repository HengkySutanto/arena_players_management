/*
  # Trampoline Arena Player Management System Schema

  1. New Tables
    - `admins`
      - `id` (uuid, primary key) - Unique identifier for admin
      - `email` (text, unique) - Admin email for login
      - `password_hash` (text) - Hashed password
      - `created_at` (timestamptz) - Account creation timestamp
    
    - `arena_settings`
      - `id` (uuid, primary key) - Unique identifier
      - `max_capacity` (integer) - Maximum number of players allowed in arena
      - `updated_at` (timestamptz) - Last update timestamp
    
    - `active_players`
      - `id` (uuid, primary key) - Unique identifier
      - `player_name` (text) - Name of the player
      - `play_duration` (integer) - Total play duration in seconds
      - `remaining_time` (integer) - Remaining time in seconds
      - `is_paused` (boolean) - Whether timer is paused
      - `started_at` (timestamptz) - When player started playing
      - `last_updated` (timestamptz) - Last time timer was updated
      - `created_at` (timestamptz) - Record creation timestamp
    
    - `waiting_queue`
      - `id` (uuid, primary key) - Unique identifier
      - `player_name` (text) - Name of the player
      - `play_duration` (integer) - Requested play duration in minutes
      - `queue_position` (integer) - Position in queue
      - `created_at` (timestamptz) - When player joined queue

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage data
*/

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read own data"
  ON admins FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Create arena_settings table
CREATE TABLE IF NOT EXISTS arena_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  max_capacity integer NOT NULL DEFAULT 10,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE arena_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can read settings"
  ON arena_settings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone authenticated can update settings"
  ON arena_settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone authenticated can insert settings"
  ON arena_settings FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create active_players table
CREATE TABLE IF NOT EXISTS active_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL,
  play_duration integer NOT NULL,
  remaining_time integer NOT NULL,
  is_paused boolean DEFAULT false,
  started_at timestamptz DEFAULT now(),
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE active_players ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can read active players"
  ON active_players FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone authenticated can insert active players"
  ON active_players FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone authenticated can update active players"
  ON active_players FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone authenticated can delete active players"
  ON active_players FOR DELETE
  TO authenticated
  USING (true);

-- Create waiting_queue table
CREATE TABLE IF NOT EXISTS waiting_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL,
  play_duration integer NOT NULL,
  queue_position integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE waiting_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can read waiting queue"
  ON waiting_queue FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone authenticated can insert to waiting queue"
  ON waiting_queue FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone authenticated can update waiting queue"
  ON waiting_queue FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone authenticated can delete from waiting queue"
  ON waiting_queue FOR DELETE
  TO authenticated
  USING (true);

-- Insert default settings
INSERT INTO arena_settings (max_capacity)
VALUES (10)
ON CONFLICT DO NOTHING;
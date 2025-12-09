/*
  # Time Tracking System Schema

  1. New Tables
    - `activities`
      - `id` (uuid, primary key) - Unique identifier for each activity
      - `user_id` (uuid, foreign key) - References auth.users
      - `date` (date) - The date when activity was performed
      - `title` (text) - Name/title of the activity
      - `category` (text) - Category like Work, Study, Sleep, Entertainment, Exercise
      - `duration` (integer) - Duration in minutes
      - `created_at` (timestamptz) - Timestamp when record was created
      - `updated_at` (timestamptz) - Timestamp when record was last updated

  2. Security
    - Enable RLS on `activities` table
    - Add policy for users to read their own activities
    - Add policy for users to insert their own activities
    - Add policy for users to update their own activities
    - Add policy for users to delete their own activities

  3. Important Notes
    - Duration is stored in minutes
    - Date is used for grouping activities per day
    - Categories help with analytics visualization
    - Foreign key ensures data integrity with auth.users
*/

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  title text NOT NULL,
  category text NOT NULL,
  duration integer NOT NULL CHECK (duration > 0),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS activities_user_id_idx ON activities(user_id);
CREATE INDEX IF NOT EXISTS activities_date_idx ON activities(date);
CREATE INDEX IF NOT EXISTS activities_user_date_idx ON activities(user_id, date);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own activities"
  ON activities FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own activities"
  ON activities FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own activities"
  ON activities FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own activities"
  ON activities FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

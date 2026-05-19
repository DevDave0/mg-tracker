-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- Enable anonymous auth first: Dashboard → Authentication → Providers → Anonymous → Enable

-- ── Tables ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS medications (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  dosage     TEXT,
  is_preset  BOOLEAN DEFAULT false,
  active     BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS medication_logs (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  medication_id UUID REFERENCES medications(id) ON DELETE SET NULL,
  taken_at      TIMESTAMPTZ DEFAULT now(),
  notes         TEXT
);

CREATE TABLE IF NOT EXISTS foods (
  id        UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id   UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name      TEXT NOT NULL,
  is_preset BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS food_logs (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  food_id      UUID REFERENCES foods(id) ON DELETE SET NULL,
  custom_name  TEXT,
  logged_at    TIMESTAMPTZ DEFAULT now(),
  symptom_note TEXT
);

CREATE TABLE IF NOT EXISTS exercises (
  id        UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id   UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name      TEXT NOT NULL,
  is_preset BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS exercise_logs (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercises(id) ON DELETE SET NULL,
  custom_name TEXT,
  duration_min INTEGER,
  logged_at   TIMESTAMPTZ DEFAULT now(),
  notes       TEXT
);

CREATE TABLE IF NOT EXISTS symptom_logs (
  id        UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  logged_at TIMESTAMPTZ DEFAULT now(),
  energy    SMALLINT CHECK (energy BETWEEN 1 AND 5),
  weakness  SMALLINT CHECK (weakness BETWEEN 1 AND 5),
  vision    SMALLINT CHECK (vision BETWEEN 1 AND 5),
  breathing SMALLINT CHECK (breathing BETWEEN 1 AND 5),
  notes     TEXT
);

-- ── Row Level Security ─────────────────────────────────────────────────────────

ALTER TABLE medications    ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE foods           ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_logs       ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises       ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_logs   ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptom_logs    ENABLE ROW LEVEL SECURITY;

-- Presets (user_id IS NULL) visible to everyone; custom rows owned by creator
CREATE POLICY "medications_select" ON medications FOR SELECT USING (user_id IS NULL OR user_id = auth.uid());
CREATE POLICY "medications_insert" ON medications FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "medications_update" ON medications FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "medications_delete" ON medications FOR DELETE USING (user_id = auth.uid());

CREATE POLICY "foods_select" ON foods FOR SELECT USING (user_id IS NULL OR user_id = auth.uid());
CREATE POLICY "foods_insert" ON foods FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "foods_update" ON foods FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "foods_delete" ON foods FOR DELETE USING (user_id = auth.uid());

CREATE POLICY "exercises_select" ON exercises FOR SELECT USING (user_id IS NULL OR user_id = auth.uid());
CREATE POLICY "exercises_insert" ON exercises FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "exercises_update" ON exercises FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "exercises_delete" ON exercises FOR DELETE USING (user_id = auth.uid());

CREATE POLICY "med_logs_rls"  ON medication_logs USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "food_logs_rls" ON food_logs       USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "ex_logs_rls"   ON exercise_logs   USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "sym_logs_rls"  ON symptom_logs    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ── Global Presets (user_id = NULL, visible to all) ───────────────────────────

INSERT INTO medications (user_id, name, dosage, is_preset) VALUES
  (NULL, 'Pyridostigmine', '60mg',  true),
  (NULL, 'Prednisone',     '10mg',  true),
  (NULL, 'Azathioprine',   '50mg',  true),
  (NULL, 'Mestinon',       '30mg',  true);

INSERT INTO foods (user_id, name, is_preset) VALUES
  (NULL, 'Oatmeal',      true),
  (NULL, 'Banana',       true),
  (NULL, 'Chicken Soup', true),
  (NULL, 'Toast',        true),
  (NULL, 'Yogurt',       true),
  (NULL, 'Salad',        true);

INSERT INTO exercises (user_id, name, is_preset) VALUES
  (NULL, 'Short Walk',        true),
  (NULL, 'Stretching',        true),
  (NULL, 'Chair Exercises',   true),
  (NULL, 'Rest/Nap',          true),
  (NULL, 'Physical Therapy',  true);

'use server';

import { createClient } from './supabase/server';
import { revalidatePath } from 'next/cache';

async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  return { supabase, userId: user.id };
}

function nextDay(dateStr: string) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

// --- Medications ---
export async function getMedications() {
  const { supabase, userId } = await getUser();
  const { data } = await supabase
    .from('medications')
    .select('*')
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .eq('active', true)
    .order('is_preset', { ascending: false })
    .order('name');
  return data ?? [];
}

export async function logMedication(medicationId: string, notes?: string) {
  const { supabase, userId } = await getUser();
  await supabase.from('medication_logs').insert({
    user_id: userId,
    medication_id: medicationId,
    notes: notes ?? null,
  });
  revalidatePath('/');
}

export async function addMedication(name: string, dosage?: string) {
  const { supabase, userId } = await getUser();
  await supabase.from('medications').insert({
    user_id: userId,
    name,
    dosage: dosage || null,
  });
  revalidatePath('/');
}

// --- Food ---
export async function getFoods() {
  const { supabase, userId } = await getUser();
  const { data } = await supabase
    .from('foods')
    .select('*')
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .order('is_preset', { ascending: false })
    .order('name');
  return data ?? [];
}

export async function logFood(foodId: string | null, customName?: string, symptomNote?: string) {
  const { supabase, userId } = await getUser();
  await supabase.from('food_logs').insert({
    user_id: userId,
    food_id: foodId,
    custom_name: customName ?? null,
    symptom_note: symptomNote ?? null,
  });
  revalidatePath('/food');
}

export async function addFood(name: string) {
  const { supabase, userId } = await getUser();
  await supabase.from('foods').insert({ user_id: userId, name });
  revalidatePath('/food');
}

// --- Exercise ---
export async function getExercises() {
  const { supabase, userId } = await getUser();
  const { data } = await supabase
    .from('exercises')
    .select('*')
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .order('is_preset', { ascending: false })
    .order('name');
  return data ?? [];
}

export async function logExercise(exerciseId: string | null, customName?: string, durationMin?: number, notes?: string) {
  const { supabase, userId } = await getUser();
  await supabase.from('exercise_logs').insert({
    user_id: userId,
    exercise_id: exerciseId,
    custom_name: customName ?? null,
    duration_min: durationMin ?? null,
    notes: notes ?? null,
  });
  revalidatePath('/exercise');
}

// --- Symptoms ---
export async function logSymptoms(data: {
  energy: number;
  weakness: number;
  vision: number;
  breathing: number;
  notes?: string;
}) {
  const { supabase, userId } = await getUser();
  await supabase.from('symptom_logs').insert({
    user_id: userId,
    energy: data.energy,
    weakness: data.weakness,
    vision: data.vision,
    breathing: data.breathing,
    notes: data.notes ?? null,
  });
  revalidatePath('/symptoms');
  revalidatePath('/week');
}

// --- Delete ---
export async function deleteData(scope: 'day' | 'week' | 'all', date?: string) {
  const { supabase, userId } = await getUser();

  const tables = [
    { table: 'medication_logs', col: 'taken_at' },
    { table: 'food_logs',       col: 'logged_at' },
    { table: 'exercise_logs',   col: 'logged_at' },
    { table: 'symptom_logs',    col: 'logged_at' },
  ] as const;

  for (const { table, col } of tables) {
    let q = (supabase.from(table) as any).delete().eq('user_id', userId);
    if (scope === 'day' && date) {
      q = q.gte(col, date).lt(col, nextDay(date));
    } else if (scope === 'week' && date) {
      const end = new Date(date);
      end.setDate(end.getDate() + 7);
      q = q.gte(col, date).lt(col, end.toISOString().split('T')[0]);
    }
    await q;
  }

  revalidatePath('/week');
  revalidatePath('/');
}

// --- Today summary ---
export async function getTodayLogs() {
  const { supabase, userId } = await getUser();
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = nextDay(today);

  const [medRes, foodRes, exRes, symRes] = await Promise.all([
    supabase
      .from('medication_logs')
      .select('medication_id')
      .eq('user_id', userId)
      .gte('taken_at', today)
      .lt('taken_at', tomorrow),
    supabase
      .from('food_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('logged_at', today)
      .lt('logged_at', tomorrow),
    supabase
      .from('exercise_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('logged_at', today)
      .lt('logged_at', tomorrow),
    supabase
      .from('symptom_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('logged_at', today)
      .lt('logged_at', tomorrow),
  ]);

  return {
    medLogs: (medRes.data ?? []) as { medication_id: string }[],
    foodCount: foodRes.count ?? 0,
    exerciseCount: exRes.count ?? 0,
    symptomsLogged: (symRes.count ?? 0) > 0,
  };
}

// --- Weekly data ---
export async function getWeeklyData(startDate: string) {
  const { supabase, userId } = await getUser();
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 7);
  const endStr = endDate.toISOString().split('T')[0];

  const [medLogs, foodLogs, exerciseLogs, symptomLogs] = await Promise.all([
    supabase
      .from('medication_logs')
      .select('medication_id, taken_at')
      .eq('user_id', userId)
      .gte('taken_at', startDate)
      .lt('taken_at', endStr),
    supabase
      .from('food_logs')
      .select('logged_at')
      .eq('user_id', userId)
      .gte('logged_at', startDate)
      .lt('logged_at', endStr),
    supabase
      .from('exercise_logs')
      .select('logged_at')
      .eq('user_id', userId)
      .gte('logged_at', startDate)
      .lt('logged_at', endStr),
    supabase
      .from('symptom_logs')
      .select('logged_at, energy, weakness, vision, breathing')
      .eq('user_id', userId)
      .gte('logged_at', startDate)
      .lt('logged_at', endStr),
  ]);

  return {
    medLogs:      medLogs.data      ?? [],
    foodLogs:     foodLogs.data     ?? [],
    exerciseLogs: exerciseLogs.data ?? [],
    symptomLogs:  symptomLogs.data  ?? [],
  };
}

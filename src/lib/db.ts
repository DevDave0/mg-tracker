import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'mg-track.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    const { mkdirSync } = require('fs');
    mkdirSync(path.dirname(DB_PATH), { recursive: true });
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initSchema(db);
  }
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS medications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      dosage TEXT,
      is_preset INTEGER DEFAULT 0,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS medication_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      medication_id INTEGER REFERENCES medications(id),
      taken_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS foods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      is_preset INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS food_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      food_id INTEGER REFERENCES foods(id),
      custom_name TEXT,
      logged_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      symptom_note TEXT
    );

    CREATE TABLE IF NOT EXISTS exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      is_preset INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS exercise_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exercise_id INTEGER REFERENCES exercises(id),
      custom_name TEXT,
      duration_min INTEGER,
      logged_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS symptom_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      logged_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      energy INTEGER CHECK(energy BETWEEN 1 AND 5),
      weakness INTEGER CHECK(weakness BETWEEN 1 AND 5),
      vision INTEGER CHECK(vision BETWEEN 1 AND 5),
      breathing INTEGER CHECK(breathing BETWEEN 1 AND 5),
      notes TEXT
    );
  `);

  // Seed presets if empty
  const medCount = (db.prepare('SELECT COUNT(*) as c FROM medications').get() as { c: number }).c;
  if (medCount === 0) {
    const insertMed = db.prepare('INSERT INTO medications (name, dosage, is_preset) VALUES (?, ?, 1)');
    [
      ['Pyridostigmine', '60mg'],
      ['Prednisone', '10mg'],
      ['Azathioprine', '50mg'],
      ['Mestinon', '30mg'],
    ].forEach(([n, d]) => insertMed.run(n, d));

    const insertFood = db.prepare('INSERT INTO foods (name, is_preset) VALUES (?, 1)');
    ['Oatmeal', 'Banana', 'Chicken Soup', 'Toast', 'Yogurt', 'Salad'].forEach(n => insertFood.run(n));

    const insertEx = db.prepare('INSERT INTO exercises (name, is_preset) VALUES (?, 1)');
    ['Short Walk', 'Stretching', 'Chair Exercises', 'Rest/Nap', 'Physical Therapy'].forEach(n => insertEx.run(n));
  }
}

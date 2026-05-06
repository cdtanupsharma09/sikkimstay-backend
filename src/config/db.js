const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../database/sikkimstay.db');
const SCHEMA_PATH = path.join(__dirname, '../../database/schema.sql');

let db;

function getDatabase() {
  if (!db) {
    db = new DatabaseSync(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL');
    db.exec('PRAGMA foreign_keys = ON');
  }
  return db;
}

function initializeDatabase() {
  const database = getDatabase();
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  // Run each statement individually to handle node:sqlite limitations
  const statements = schema.split(';').map(s => s.trim()).filter(s => s.length > 0 && !s.startsWith('--'));
  for (const stmt of statements) {
    try { database.exec(stmt + ';'); } catch { /* ignore IF NOT EXISTS errors */ }
  }
  console.log('Database initialized');
  return database;
}

module.exports = { getDatabase, initializeDatabase };

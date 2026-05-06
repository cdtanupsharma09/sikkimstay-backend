const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sikkimstay',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
});

async function initializeDatabase() {
  const dbName = process.env.DB_NAME || 'sikkimstay';

  // Create the database if it doesn't exist yet
  const tempConn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });
  await tempConn.execute(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await tempConn.end();

  // Run schema
  const schema = fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8');
  const statements = schema
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  const conn = await pool.getConnection();
  try {
    for (const stmt of statements) {
      await conn.execute(stmt);
    }
    console.log('Database initialized');
  } finally {
    conn.release();
  }
}

module.exports = { pool, initializeDatabase };

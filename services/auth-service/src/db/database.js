/**
 * Database initialization and operations for Auth Service
 * Uses SQLite with better-sqlite3 for synchronous operations
 */

const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.AUTH_DB_PATH || './data/auth.db';

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Enable foreign keys
db.pragma('journal_mode = WAL');

/**
 * Initialize database schema and seed data
 */
async function initializeDatabase() {
  console.log('Initializing Auth database...');

  // Create users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create refresh tokens table
  db.exec(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token);
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
  `);

  // Seed test users if they don't exist
  await seedTestUsers();

  console.log('Auth database initialized successfully');
}

/**
 * Seed test users for development and testing
 */
async function seedTestUsers() {
  const testUsers = [
    {
      id: 'user-001',
      email: 'testuser@example.com',
      password: 'TestPassword123!',
      name: 'Test User',
      role: 'user'
    },
    {
      id: 'user-002',
      email: 'admin@example.com',
      password: 'AdminPassword123!',
      name: 'Admin User',
      role: 'admin'
    },
    {
      id: 'user-003',
      email: 'john.doe@example.com',
      password: 'JohnDoe123!',
      name: 'John Doe',
      role: 'user'
    }
  ];

  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO users (id, email, password, name, role)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const user of testUsers) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    insertStmt.run(user.id, user.email, hashedPassword, user.name, user.role);
  }

  console.log('Test users seeded');
}

/**
 * Find user by email
 */
function findUserByEmail(email) {
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  return stmt.get(email);
}

/**
 * Find user by ID
 */
function findUserById(id) {
  const stmt = db.prepare('SELECT id, email, name, role, created_at FROM users WHERE id = ?');
  return stmt.get(id);
}

/**
 * Store refresh token
 */
function storeRefreshToken(id, userId, token, expiresAt) {
  const stmt = db.prepare(`
    INSERT INTO refresh_tokens (id, user_id, token, expires_at)
    VALUES (?, ?, ?, ?)
  `);
  stmt.run(id, userId, token, expiresAt);
}

/**
 * Find refresh token
 */
function findRefreshToken(token) {
  const stmt = db.prepare(`
    SELECT rt.*, u.email, u.name, u.role
    FROM refresh_tokens rt
    JOIN users u ON rt.user_id = u.id
    WHERE rt.token = ? AND rt.expires_at > datetime('now')
  `);
  return stmt.get(token);
}

/**
 * Delete refresh token
 */
function deleteRefreshToken(token) {
  const stmt = db.prepare('DELETE FROM refresh_tokens WHERE token = ?');
  stmt.run(token);
}

/**
 * Delete all refresh tokens for a user
 */
function deleteUserRefreshTokens(userId) {
  const stmt = db.prepare('DELETE FROM refresh_tokens WHERE user_id = ?');
  stmt.run(userId);
}

module.exports = {
  db,
  initializeDatabase,
  findUserByEmail,
  findUserById,
  storeRefreshToken,
  findRefreshToken,
  deleteRefreshToken,
  deleteUserRefreshTokens
};

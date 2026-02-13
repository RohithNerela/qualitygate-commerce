/**
 * Database initialization and operations for Orders Service
 * Uses SQLite with better-sqlite3 for synchronous operations
 */

const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.ORDERS_DB_PATH || './data/orders.db';

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Enable foreign keys and WAL mode
db.pragma('journal_mode = WAL');

/**
 * Initialize database schema and seed data
 */
async function initializeDatabase() {
  console.log('Initializing Orders database...');

  // Create orders table
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      total REAL NOT NULL,
      items TEXT NOT NULL,
      shipping_address TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create order_items table for normalized storage
  db.exec(`
    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )
  `);

  // Create indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
    CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
  `);

  // Seed sample orders
  await seedSampleOrders();

  console.log('Orders database initialized successfully');
}

/**
 * Seed sample orders for development and testing
 */
async function seedSampleOrders() {
  const sampleOrders = [
    {
      id: 'order-001',
      userId: 'user-001',
      status: 'completed',
      total: 99.99,
      items: JSON.stringify([
        { productName: 'Wireless Mouse', quantity: 1, price: 29.99 },
        { productName: 'USB-C Cable', quantity: 2, price: 15.00 },
        { productName: 'Laptop Stand', quantity: 1, price: 40.00 }
      ]),
      shippingAddress: '123 Test St, Test City, TC 12345',
      notes: 'Sample order for testing'
    },
    {
      id: 'order-002',
      userId: 'user-001',
      status: 'pending',
      total: 149.50,
      items: JSON.stringify([
        { productName: 'Mechanical Keyboard', quantity: 1, price: 149.50 }
      ]),
      shippingAddress: '123 Test St, Test City, TC 12345',
      notes: null
    }
  ];

  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO orders (id, user_id, status, total, items, shipping_address, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const order of sampleOrders) {
    insertStmt.run(
      order.id,
      order.userId,
      order.status,
      order.total,
      order.items,
      order.shippingAddress,
      order.notes
    );
  }

  console.log('Sample orders seeded');
}

/**
 * Create a new order
 */
function createOrder(userId, orderData) {
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO orders (id, user_id, status, total, items, shipping_address, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    userId,
    'pending',
    orderData.total,
    JSON.stringify(orderData.items),
    orderData.shippingAddress || null,
    orderData.notes || null,
    now,
    now
  );

  return getOrderById(id);
}

/**
 * Get order by ID
 */
function getOrderById(id) {
  const stmt = db.prepare('SELECT * FROM orders WHERE id = ?');
  const order = stmt.get(id);

  if (order) {
    order.items = JSON.parse(order.items);
  }

  return order;
}

/**
 * Get all orders for a user
 */
function getOrdersByUserId(userId, options = {}) {
  const { status, limit = 50, offset = 0, sortBy = 'created_at', sortOrder = 'DESC' } = options;

  let query = 'SELECT * FROM orders WHERE user_id = ?';
  const params = [userId];

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  // Validate sort fields to prevent SQL injection
  const validSortFields = ['created_at', 'updated_at', 'total', 'status'];
  const validSortOrders = ['ASC', 'DESC'];

  const safeSortBy = validSortFields.includes(sortBy) ? sortBy : 'created_at';
  const safeSortOrder = validSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

  query += ` ORDER BY ${safeSortBy} ${safeSortOrder} LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const stmt = db.prepare(query);
  const orders = stmt.all(...params);

  return orders.map(order => ({
    ...order,
    items: JSON.parse(order.items)
  }));
}

/**
 * Update order status
 */
function updateOrderStatus(id, status, userId) {
  const order = getOrderById(id);

  if (!order) {
    return null;
  }

  // Ensure user owns the order
  if (order.user_id !== userId) {
    throw new Error('Unauthorized: You do not own this order');
  }

  // Validate status transition
  const validTransitions = {
    pending: ['processing', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['delivered', 'cancelled'],
    delivered: [],
    cancelled: []
  };

  if (!validTransitions[order.status]?.includes(status)) {
    throw new Error(`Invalid status transition from ${order.status} to ${status}`);
  }

  const stmt = db.prepare(`
    UPDATE orders
    SET status = ?, updated_at = ?
    WHERE id = ?
  `);

  stmt.run(status, new Date().toISOString(), id);

  return getOrderById(id);
}

/**
 * Cancel an order
 */
function cancelOrder(id, userId) {
  const order = getOrderById(id);

  if (!order) {
    return null;
  }

  // Ensure user owns the order
  if (order.user_id !== userId) {
    throw new Error('Unauthorized: You do not own this order');
  }

  // Can only cancel pending or processing orders
  if (!['pending', 'processing'].includes(order.status)) {
    throw new Error(`Cannot cancel order with status: ${order.status}`);
  }

  const stmt = db.prepare(`
    UPDATE orders
    SET status = 'cancelled', updated_at = ?
    WHERE id = ?
  `);

  stmt.run(new Date().toISOString(), id);

  return getOrderById(id);
}

/**
 * Get order count for a user
 */
function getOrderCount(userId, status = null) {
  let query = 'SELECT COUNT(*) as count FROM orders WHERE user_id = ?';
  const params = [userId];

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  const stmt = db.prepare(query);
  return stmt.get(...params).count;
}

module.exports = {
  db,
  initializeDatabase,
  createOrder,
  getOrderById,
  getOrdersByUserId,
  updateOrderStatus,
  cancelOrder,
  getOrderCount
};

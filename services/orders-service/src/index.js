/**
 * Orders Service - Main Entry Point
 * Handles order management with REST and GraphQL APIs
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { graphqlHTTP } = require('express-graphql');
const ordersRoutes = require('./routes/orders');
const { initializeDatabase } = require('./db/database');
const { schema, rootResolver } = require('./graphql/schema');
const { authenticateToken } = require('./middleware/auth');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'orders-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// REST API routes
app.use('/orders', ordersRoutes);

// GraphQL endpoint (requires authentication)
app.use('/graphql', authenticateToken, graphqlHTTP((req) => ({
  schema: schema,
  rootValue: rootResolver,
  graphiql: process.env.NODE_ENV !== 'production',
  context: { user: req.user }
})));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.name || 'Internal Server Error',
    message: err.message || 'An unexpected error occurred'
  });
});

// Initialize database and start server
initializeDatabase()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Orders Service running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`GraphQL playground: http://localhost:${PORT}/graphql`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

module.exports = app;

/**
 * Orders Routes
 * REST API endpoints for order management
 */

const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const {
  createOrder,
  getOrderById,
  getOrdersByUserId,
  cancelOrder,
  getOrderCount
} = require('../db/database');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * POST /orders
 * Create a new order
 */
router.post(
  '/',
  [
    body('items')
      .isArray({ min: 1 })
      .withMessage('Items must be a non-empty array'),
    body('items.*.productName')
      .notEmpty()
      .withMessage('Product name is required'),
    body('items.*.quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be a positive integer'),
    body('items.*.price')
      .isFloat({ min: 0 })
      .withMessage('Price must be a non-negative number'),
    body('shippingAddress')
      .optional()
      .isString()
      .isLength({ max: 500 }),
    body('notes')
      .optional()
      .isString()
      .isLength({ max: 1000 })
  ],
  (req, res) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation Error',
          details: errors.array()
        });
      }

      const { items, shippingAddress, notes } = req.body;

      // Calculate total
      const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

      // Create order
      const order = createOrder(req.user.id, {
        items,
        total: Math.round(total * 100) / 100, // Round to 2 decimal places
        shippingAddress,
        notes
      });

      res.status(201).json({
        message: 'Order created successfully',
        order: {
          id: order.id,
          userId: order.user_id,
          status: order.status,
          total: order.total,
          items: order.items,
          shippingAddress: order.shipping_address,
          notes: order.notes,
          createdAt: order.created_at,
          updatedAt: order.updated_at
        }
      });
    } catch (error) {
      console.error('Create order error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to create order'
      });
    }
  }
);

/**
 * GET /orders
 * List all orders for the authenticated user
 */
router.get(
  '/',
  [
    query('status')
      .optional()
      .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
      .withMessage('Invalid status filter'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('offset')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Offset must be non-negative'),
    query('sortBy')
      .optional()
      .isIn(['created_at', 'updated_at', 'total', 'status'])
      .withMessage('Invalid sort field'),
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc', 'ASC', 'DESC'])
      .withMessage('Sort order must be asc or desc')
  ],
  (req, res) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation Error',
          details: errors.array()
        });
      }

      const { status, limit, offset, sortBy, sortOrder } = req.query;

      const orders = getOrdersByUserId(req.user.id, {
        status,
        limit: limit ? parseInt(limit) : 50,
        offset: offset ? parseInt(offset) : 0,
        sortBy,
        sortOrder
      });

      const totalCount = getOrderCount(req.user.id, status);

      res.json({
        orders: orders.map(order => ({
          id: order.id,
          userId: order.user_id,
          status: order.status,
          total: order.total,
          items: order.items,
          shippingAddress: order.shipping_address,
          notes: order.notes,
          createdAt: order.created_at,
          updatedAt: order.updated_at
        })),
        pagination: {
          total: totalCount,
          limit: limit ? parseInt(limit) : 50,
          offset: offset ? parseInt(offset) : 0
        }
      });
    } catch (error) {
      console.error('List orders error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to fetch orders'
      });
    }
  }
);

/**
 * GET /orders/:id
 * Get a specific order by ID
 */
router.get(
  '/:id',
  [
    param('id')
      .notEmpty()
      .withMessage('Order ID is required')
  ],
  (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation Error',
          details: errors.array()
        });
      }

      const order = getOrderById(req.params.id);

      if (!order) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Order not found'
        });
      }

      // Ensure user owns the order
      if (order.user_id !== req.user.id) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You do not have access to this order'
        });
      }

      res.json({
        order: {
          id: order.id,
          userId: order.user_id,
          status: order.status,
          total: order.total,
          items: order.items,
          shippingAddress: order.shipping_address,
          notes: order.notes,
          createdAt: order.created_at,
          updatedAt: order.updated_at
        }
      });
    } catch (error) {
      console.error('Get order error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to fetch order'
      });
    }
  }
);

/**
 * PATCH /orders/:id/cancel
 * Cancel an order
 */
router.patch(
  '/:id/cancel',
  [
    param('id')
      .notEmpty()
      .withMessage('Order ID is required')
  ],
  (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation Error',
          details: errors.array()
        });
      }

      const order = cancelOrder(req.params.id, req.user.id);

      if (!order) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Order not found'
        });
      }

      res.json({
        message: 'Order cancelled successfully',
        order: {
          id: order.id,
          userId: order.user_id,
          status: order.status,
          total: order.total,
          items: order.items,
          shippingAddress: order.shipping_address,
          notes: order.notes,
          createdAt: order.created_at,
          updatedAt: order.updated_at
        }
      });
    } catch (error) {
      console.error('Cancel order error:', error);

      if (error.message.includes('Unauthorized')) {
        return res.status(403).json({
          error: 'Forbidden',
          message: error.message
        });
      }

      if (error.message.includes('Cannot cancel')) {
        return res.status(400).json({
          error: 'Bad Request',
          message: error.message
        });
      }

      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to cancel order'
      });
    }
  }
);

module.exports = router;

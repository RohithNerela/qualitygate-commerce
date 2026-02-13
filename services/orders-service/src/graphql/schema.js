/**
 * GraphQL Schema and Resolvers for Orders Service
 */

const { buildSchema } = require('graphql');
const { getOrdersByUserId, getOrderById, getOrderCount } = require('../db/database');

// GraphQL Schema Definition
const schema = buildSchema(`
  """
  Order item representing a product in an order
  """
  type OrderItem {
    productName: String!
    quantity: Int!
    price: Float!
  }

  """
  Order status enum
  """
  enum OrderStatus {
    pending
    processing
    shipped
    delivered
    cancelled
  }

  """
  Order entity
  """
  type Order {
    id: ID!
    userId: String!
    status: OrderStatus!
    total: Float!
    items: [OrderItem!]!
    shippingAddress: String
    notes: String
    createdAt: String!
    updatedAt: String!
  }

  """
  Pagination information
  """
  type PaginationInfo {
    total: Int!
    limit: Int!
    offset: Int!
    hasMore: Boolean!
  }

  """
  Orders list with pagination
  """
  type OrdersConnection {
    orders: [Order!]!
    pagination: PaginationInfo!
  }

  """
  Query root
  """
  type Query {
    """
    Get all orders for the authenticated user
    """
    orders(
      status: OrderStatus
      limit: Int = 50
      offset: Int = 0
    ): OrdersConnection!

    """
    Get a specific order by ID
    """
    order(id: ID!): Order
  }
`);

// Root resolver
const rootResolver = {
  orders: ({ status, limit = 50, offset = 0 }, context) => {
    if (!context.user) {
      throw new Error('Authentication required');
    }

    const orders = getOrdersByUserId(context.user.id, {
      status,
      limit,
      offset
    });

    const totalCount = getOrderCount(context.user.id, status);

    return {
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
        limit,
        offset,
        hasMore: offset + orders.length < totalCount
      }
    };
  },

  order: ({ id }, context) => {
    if (!context.user) {
      throw new Error('Authentication required');
    }

    const order = getOrderById(id);

    if (!order) {
      return null;
    }

    // Ensure user owns the order
    if (order.user_id !== context.user.id) {
      throw new Error('You do not have access to this order');
    }

    return {
      id: order.id,
      userId: order.user_id,
      status: order.status,
      total: order.total,
      items: order.items,
      shippingAddress: order.shipping_address,
      notes: order.notes,
      createdAt: order.created_at,
      updatedAt: order.updated_at
    };
  }
};

module.exports = {
  schema,
  rootResolver
};

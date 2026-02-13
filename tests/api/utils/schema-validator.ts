/**
 * JSON Schema Validator Utility
 * Validates API responses against defined schemas
 */

import Ajv, { JSONSchemaType, ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true, verbose: true });
addFormats(ajv);

// Login Response Schema
export const loginResponseSchema = {
  type: 'object',
  properties: {
    accessToken: { type: 'string', minLength: 1 },
    refreshToken: { type: 'string', minLength: 1 },
    tokenType: { type: 'string', enum: ['Bearer'] },
    expiresIn: { type: 'string' },
    user: {
      type: 'object',
      properties: {
        id: { type: 'string', minLength: 1 },
        email: { type: 'string', format: 'email' },
        name: { type: 'string', minLength: 1 },
        role: { type: 'string', enum: ['user', 'admin'] }
      },
      required: ['id', 'email', 'name', 'role'],
      additionalProperties: false
    }
  },
  required: ['accessToken', 'refreshToken', 'tokenType', 'expiresIn', 'user'],
  additionalProperties: false
};

// Order Item Schema
const orderItemSchema = {
  type: 'object',
  properties: {
    productName: { type: 'string', minLength: 1 },
    quantity: { type: 'integer', minimum: 1 },
    price: { type: 'number', minimum: 0 }
  },
  required: ['productName', 'quantity', 'price'],
  additionalProperties: false
};

// Order Schema
export const orderSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', minLength: 1 },
    userId: { type: 'string', minLength: 1 },
    status: { type: 'string', enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] },
    total: { type: 'number', minimum: 0 },
    items: {
      type: 'array',
      items: orderItemSchema,
      minItems: 1
    },
    shippingAddress: { type: ['string', 'null'] },
    notes: { type: ['string', 'null'] },
    createdAt: { type: 'string' },
    updatedAt: { type: 'string' }
  },
  required: ['id', 'userId', 'status', 'total', 'items', 'createdAt', 'updatedAt'],
  additionalProperties: false
};

// Create Order Response Schema
export const createOrderResponseSchema = {
  type: 'object',
  properties: {
    message: { type: 'string' },
    order: orderSchema
  },
  required: ['message', 'order'],
  additionalProperties: false
};

// Get Orders Response Schema
export const getOrdersResponseSchema = {
  type: 'object',
  properties: {
    orders: {
      type: 'array',
      items: orderSchema
    },
    pagination: {
      type: 'object',
      properties: {
        total: { type: 'integer', minimum: 0 },
        limit: { type: 'integer', minimum: 1 },
        offset: { type: 'integer', minimum: 0 }
      },
      required: ['total', 'limit', 'offset'],
      additionalProperties: false
    }
  },
  required: ['orders', 'pagination'],
  additionalProperties: false
};

// Error Response Schema
export const errorResponseSchema = {
  type: 'object',
  properties: {
    error: { type: 'string' },
    message: { type: 'string' },
    details: {
      type: 'array',
      items: {
        type: 'object'
      }
    }
  },
  required: ['error', 'message'],
  additionalProperties: true
};

// Health Response Schema
export const healthResponseSchema = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['healthy'] },
    service: { type: 'string' },
    timestamp: { type: 'string' },
    uptime: { type: 'number', minimum: 0 }
  },
  required: ['status', 'service', 'timestamp', 'uptime'],
  additionalProperties: false
};

// Compile validators
export const validateLoginResponse = ajv.compile(loginResponseSchema);
export const validateOrder = ajv.compile(orderSchema);
export const validateCreateOrderResponse = ajv.compile(createOrderResponseSchema);
export const validateGetOrdersResponse = ajv.compile(getOrdersResponseSchema);
export const validateErrorResponse = ajv.compile(errorResponseSchema);
export const validateHealthResponse = ajv.compile(healthResponseSchema);

/**
 * Validate data against a schema and return errors
 */
export function validateSchema<T>(
  validator: ValidateFunction<T>,
  data: unknown
): { valid: boolean; errors: string[] } {
  const valid = validator(data);

  if (!valid && validator.errors) {
    const errors = validator.errors.map((err) => {
      return `${err.instancePath || 'root'}: ${err.message}`;
    });
    return { valid: false, errors };
  }

  return { valid: true, errors: [] };
}

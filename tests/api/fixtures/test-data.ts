/**
 * Test Data Fixtures
 * Centralized test data for API tests
 */

export const testUsers = {
  validUser: {
    email: 'testuser@example.com',
    password: 'TestPassword123!'
  },
  adminUser: {
    email: 'admin@example.com',
    password: 'AdminPassword123!'
  },
  invalidUser: {
    email: 'invalid@example.com',
    password: 'WrongPassword!'
  },
  malformedEmail: {
    email: 'not-an-email',
    password: 'SomePassword123!'
  }
};

export const testOrders = {
  validOrder: {
    items: [
      { productName: 'Test Product 1', quantity: 2, price: 29.99 },
      { productName: 'Test Product 2', quantity: 1, price: 49.99 }
    ],
    shippingAddress: '123 Test Street, Test City, TC 12345',
    notes: 'Test order notes'
  },
  singleItemOrder: {
    items: [
      { productName: 'Single Item', quantity: 1, price: 99.99 }
    ]
  },
  multipleItemsOrder: {
    items: [
      { productName: 'Item A', quantity: 3, price: 10.00 },
      { productName: 'Item B', quantity: 2, price: 20.00 },
      { productName: 'Item C', quantity: 1, price: 30.00 }
    ],
    shippingAddress: '456 Multi Street, Multi City, MC 67890'
  },
  emptyItemsOrder: {
    items: []
  },
  invalidItemOrder: {
    items: [
      { productName: '', quantity: 0, price: -10 }
    ]
  },
  missingFieldsOrder: {
    items: [
      { productName: 'Missing Fields' }
    ]
  }
};

// Data-driven test cases for login
export const loginTestCases = [
  {
    name: 'Valid user login',
    email: testUsers.validUser.email,
    password: testUsers.validUser.password,
    expectedStatus: 200,
    shouldSucceed: true
  },
  {
    name: 'Admin user login',
    email: testUsers.adminUser.email,
    password: testUsers.adminUser.password,
    expectedStatus: 200,
    shouldSucceed: true
  },
  {
    name: 'Invalid password',
    email: testUsers.validUser.email,
    password: 'WrongPassword!',
    expectedStatus: 401,
    shouldSucceed: false
  },
  {
    name: 'Non-existent user',
    email: 'nonexistent@example.com',
    password: 'SomePassword123!',
    expectedStatus: 401,
    shouldSucceed: false
  },
  {
    name: 'Empty password',
    email: testUsers.validUser.email,
    password: '',
    expectedStatus: 400,
    shouldSucceed: false
  },
  {
    name: 'Malformed email',
    email: 'not-an-email',
    password: 'SomePassword123!',
    expectedStatus: 400,
    shouldSucceed: false
  }
];

// Data-driven test cases for order creation
export const createOrderTestCases = [
  {
    name: 'Single item order',
    data: testOrders.singleItemOrder,
    expectedStatus: 201,
    shouldSucceed: true
  },
  {
    name: 'Multiple items order',
    data: testOrders.multipleItemsOrder,
    expectedStatus: 201,
    shouldSucceed: true
  },
  {
    name: 'Order with all fields',
    data: testOrders.validOrder,
    expectedStatus: 201,
    shouldSucceed: true
  },
  {
    name: 'Empty items array',
    data: testOrders.emptyItemsOrder,
    expectedStatus: 400,
    shouldSucceed: false
  },
  {
    name: 'Invalid item data',
    data: testOrders.invalidItemOrder,
    expectedStatus: 400,
    shouldSucceed: false
  }
];

// GraphQL queries
export const graphqlQueries = {
  getAllOrders: `
    query GetOrders {
      orders {
        orders {
          id
          status
          total
          createdAt
        }
        pagination {
          total
          limit
          offset
          hasMore
        }
      }
    }
  `,
  getOrdersWithFilter: `
    query GetOrders($status: OrderStatus) {
      orders(status: $status) {
        orders {
          id
          status
          total
          createdAt
        }
        pagination {
          total
        }
      }
    }
  `,
  getSingleOrder: `
    query GetOrder($id: ID!) {
      order(id: $id) {
        id
        userId
        status
        total
        items {
          productName
          quantity
          price
        }
        shippingAddress
        notes
        createdAt
        updatedAt
      }
    }
  `
};

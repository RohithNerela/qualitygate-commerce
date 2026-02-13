import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import OrderCard from '../components/OrderCard';

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {};
      if (statusFilter) {
        params.status = statusFilter;
      }

      const response = await api.getOrders(params);
      setOrders(response.orders);
    } catch (err) {
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
  };

  return (
    <div data-testid="orders-page">
      <div className="page-header">
        <h1 className="page-title" data-testid="page-title">My Orders</h1>
        <Link to="/orders/new" className="btn btn-primary" data-testid="create-order-link">
          Create New Order
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <label htmlFor="status-filter" style={{ fontWeight: 500 }}>
            Filter by Status:
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={handleStatusChange}
            className="form-input"
            style={{ width: 'auto' }}
            data-testid="status-filter"
          >
            <option value="">All Orders</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" data-testid="orders-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading" data-testid="loading-spinner">
          <div className="spinner"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state" data-testid="empty-state">
          <div className="empty-state-icon">📦</div>
          <h2>No orders found</h2>
          <p>
            {statusFilter
              ? `No ${statusFilter} orders found.`
              : "You haven't placed any orders yet."}
          </p>
          <Link to="/orders/new" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Create Your First Order
          </Link>
        </div>
      ) : (
        <div data-testid="orders-list">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onOrderUpdated={fetchOrders}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default OrdersPage;

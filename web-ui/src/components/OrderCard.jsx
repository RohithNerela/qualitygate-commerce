import { useState } from 'react';
import { api } from '../services/api';

function OrderCard({ order, onOrderUpdated }) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState(null);

  const canCancel = ['pending', 'processing'].includes(order.status);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    setCancelling(true);
    setError(null);

    try {
      await api.cancelOrder(order.id);
      if (onOrderUpdated) {
        onOrderUpdated();
      }
    } catch (err) {
      setError(err.message || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="order-card" data-testid={`order-card-${order.id}`}>
      <div className="order-header">
        <div>
          <span className="order-id" data-testid="order-id">
            Order #{order.id.slice(0, 8)}
          </span>
          <span className={`status-badge status-${order.status}`} data-testid="order-status">
            {order.status}
          </span>
        </div>
        <div className="order-total" data-testid="order-total">
          {formatCurrency(order.total)}
        </div>
      </div>

      <div className="order-items" data-testid="order-items">
        {order.items.map((item, index) => (
          <div key={index} className="order-item" data-testid={`order-item-${index}`}>
            <span>
              {item.productName} x {item.quantity}
            </span>
            <span>{formatCurrency(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>

      {error && (
        <div className="alert alert-error" data-testid="order-error">
          {error}
        </div>
      )}

      <div className="order-footer">
        <span className="order-date" data-testid="order-date">
          {formatDate(order.createdAt)}
        </span>

        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="btn btn-danger btn-sm"
            data-testid="cancel-order-button"
          >
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>
    </div>
  );
}

export default OrderCard;

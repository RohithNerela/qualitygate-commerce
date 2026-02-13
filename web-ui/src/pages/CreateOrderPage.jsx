import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const emptyItem = { productName: '', quantity: 1, price: 0 };

function CreateOrderPage() {
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const addItem = () => {
    setItems([...items, { ...emptyItem }]);
  };

  const removeItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      [field]: field === 'quantity' ? parseInt(value) || 0 : field === 'price' ? parseFloat(value) || 0 : value
    };
    setItems(newItems);
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const isValid = () => {
    return items.every(
      (item) => item.productName.trim() && item.quantity > 0 && item.price >= 0
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValid()) {
      setError('Please fill in all item fields correctly');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const orderData = {
        items: items.map((item) => ({
          productName: item.productName.trim(),
          quantity: item.quantity,
          price: item.price
        })),
        shippingAddress: shippingAddress.trim() || undefined,
        notes: notes.trim() || undefined
      };

      await api.createOrder(orderData);
      navigate('/orders');
    } catch (err) {
      setError(err.data?.message || err.message || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="create-order-page">
      <div className="page-header">
        <h1 className="page-title" data-testid="page-title">Create New Order</h1>
      </div>

      <div className="card">
        {error && (
          <div className="alert alert-error" data-testid="create-order-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} data-testid="create-order-form">
          <h3 style={{ marginBottom: '1rem' }}>Order Items</h3>

          <div className="order-items-list" data-testid="order-items-list">
            {items.map((item, index) => (
              <div key={index} className="order-item-row" data-testid={`item-row-${index}`}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Product Name</label>
                  <input
                    type="text"
                    value={item.productName}
                    onChange={(e) => updateItem(index, 'productName', e.target.value)}
                    className="form-input"
                    placeholder="Enter product name"
                    required
                    data-testid={`product-name-${index}`}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Quantity</label>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                    className="form-input"
                    min="1"
                    required
                    data-testid={`quantity-${index}`}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Price ($)</label>
                  <input
                    type="number"
                    value={item.price}
                    onChange={(e) => updateItem(index, 'price', e.target.value)}
                    className="form-input"
                    min="0"
                    step="0.01"
                    required
                    data-testid={`price-${index}`}
                  />
                </div>

                <div style={{ paddingTop: '1.75rem' }}>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    disabled={items.length === 1}
                    className="btn btn-danger btn-sm"
                    data-testid={`remove-item-${index}`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addItem}
            className="btn btn-outline add-item-btn"
            data-testid="add-item-button"
          >
            + Add Another Item
          </button>

          <div className="form-group" style={{ marginTop: '1.5rem' }}>
            <label htmlFor="shippingAddress" className="form-label">
              Shipping Address (Optional)
            </label>
            <textarea
              id="shippingAddress"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="form-textarea"
              rows="3"
              placeholder="Enter shipping address"
              data-testid="shipping-address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="notes" className="form-label">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="form-textarea"
              rows="2"
              placeholder="Any special instructions"
              data-testid="order-notes"
            />
          </div>

          <div className="order-summary">
            <div className="total-row">
              <span>Total:</span>
              <span data-testid="order-total">{formatCurrency(calculateTotal())}</span>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
            <button
              type="submit"
              disabled={loading || !isValid()}
              className="btn btn-primary"
              data-testid="submit-order-button"
            >
              {loading ? 'Creating Order...' : 'Create Order'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="btn btn-outline"
              data-testid="cancel-button"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateOrderPage;

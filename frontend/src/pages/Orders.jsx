import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { ClipboardList, Calendar, MapPin, AlertTriangle, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    try {
      const response = await API.get('/orders/history');
      setOrders(response.data);
    } catch (err) {
      console.error("Failed to load orders history", err);
      setError("Failed to load order history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    
    try {
      await API.put(`/orders/cancel/${orderId}`);
      // Re-fetch or update locally
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'CANCELLED' } : o));
    } catch (err) {
      console.error("Order cancellation failed", err);
      alert(err.response?.data?.message || "Failed to cancel order");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusStep = (status) => {
    switch (status) {
      case 'PENDING': return 1;
      case 'CONFIRMED': return 2;
      case 'DELIVERED': return 3;
      case 'CANCELLED': return -1;
      default: return 1;
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading order history...</p>
      </div>
    );
  }

  return (
    <div className="orders-container animate-fade-in">
      <div className="orders-header">
        <h2>Your Order History</h2>
        <p>Track and manage your past and current food orders</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {orders.length === 0 ? (
        <div className="glass-card empty-orders-card container-margin">
          <ClipboardList size={64} className="empty-orders-icon" />
          <h3>No Orders Placed Yet</h3>
          <p>It looks like you haven't ordered anything yet. What are you waiting for?</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const step = getStatusStep(order.status);
            return (
              <div key={order.id} className="glass-card order-card animate-slide-up">
                {/* Card Title Header */}
                <div className="order-card-header">
                  <div className="order-meta-info">
                    <span className="order-id-label">Order #{order.id}</span>
                    <span className="order-date-tag">
                      <Calendar size={14} />
                      {formatDate(order.orderDate)}
                    </span>
                  </div>
                  
                  <span className={`badge badge-${order.status.toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>

                {/* Progress Tracker (Not for Cancelled) */}
                {step !== -1 ? (
                  <div className="order-progress-tracker">
                    <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
                      <span className="step-dot"></span>
                      <span className="step-label">Placed</span>
                    </div>
                    <div className="progress-bar-connector">
                      <div className="connector-fill" style={{ width: step >= 2 ? '100%' : '0%' }}></div>
                    </div>
                    <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
                      <span className="step-dot"></span>
                      <span className="step-label">Confirmed</span>
                    </div>
                    <div className="progress-bar-connector">
                      <div className="connector-fill" style={{ width: step >= 3 ? '100%' : '0%' }}></div>
                    </div>
                    <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>
                      <span className="step-dot"></span>
                      <span className="step-label">Delivered</span>
                    </div>
                  </div>
                ) : (
                  <div className="cancelled-progress-banner">
                    <XCircle size={16} />
                    <span>This order has been cancelled and refunded (if applicable)</span>
                  </div>
                )}

                {/* Order Details Body */}
                <div className="order-card-body">
                  <div className="order-items-summary">
                    <h4>Items Ordered</h4>
                    <ul className="order-items-list">
                      {order.orderItems.map((item) => (
                        <li key={item.id} className="order-item-detail">
                          <span className="item-name-qty">{item.menuItemName} <span className="item-qty-lbl">x{item.quantity}</span></span>
                          <span className="item-price-lbl">${(item.price * item.quantity).toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="order-delivery-details">
                    <h4>Delivery Details</h4>
                    <div className="delivery-detail-row">
                      <MapPin size={16} className="detail-icon" />
                      <span>{order.address}</span>
                    </div>
                    <div className="delivery-detail-row">
                      <CheckCircle size={16} className="detail-icon" />
                      <span>Phone: {order.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Order Footer Actions */}
                <div className="order-card-footer">
                  <div className="order-total-block">
                    <span>Total AmountPaid</span>
                    <span className="order-total-price">${order.totalAmount.toFixed(2)}</span>
                  </div>

                  {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      className="btn btn-secondary btn-cancel-action"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;

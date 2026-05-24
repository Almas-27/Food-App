import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { Trash2, Plus, Minus, CreditCard, ShoppingBag, Truck, MapPin, Phone } from 'lucide-react';
import API from '../services/api';
import './Cart.css';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, clearCart, getCartTotal } = useContext(CartContext);
  const navigate = useNavigate();

  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = getCartTotal();
  const deliveryFee = subtotal > 30 || subtotal === 0 ? 0 : 2.99;
  const total = subtotal + deliveryFee;

  const handleQuantityUpdate = (itemId, currentQty, delta) => {
    const nextQty = currentQty + delta;
    if (nextQty >= 1) {
      updateQuantity(itemId, nextQty);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');

    if (cartItems.length === 0) {
      setError('Your cart is empty');
      return;
    }

    if (!address.trim() || !phone.trim()) {
      setError('Please provide delivery address and phone number');
      return;
    }

    setIsSubmitting(true);
    try {
      await API.post('/orders', { address, phone });
      
      // Order placed successfully, clear cart locally
      await clearCart();
      
      // Redirect to orders history page
      navigate('/orders');
    } catch (err) {
      console.error("Order checkout failed", err);
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty-container container-margin animate-fade-in">
        <div className="glass-card empty-cart-card">
          <ShoppingBag size={64} className="empty-cart-icon" />
          <h2>Your Cart is Empty</h2>
          <p>Add delicious meals from your favorite restaurants and check them out here.</p>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            Browse Restaurants
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container animate-fade-in">
      <div className="cart-header">
        <h2>Your Shopping Cart</h2>
        <button onClick={clearCart} className="btn-clear-cart">Clear All Items</button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="cart-layout">
        {/* Cart Item List */}
        <div className="cart-items-section">
          {cartItems.map((item) => (
            <div key={item.id} className="glass-card cart-item-row animate-slide-up">
              <img
                src={item.menuItemImageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'}
                alt={item.menuItemName}
                className="cart-item-img"
              />
              <div className="cart-item-details">
                <h3>{item.menuItemName}</h3>
                <span className="cart-item-unit-price">${item.menuItemPrice.toFixed(2)} each</span>
              </div>
              
              <div className="cart-item-controls">
                <div className="qty-selector">
                  <button onClick={() => handleQuantityUpdate(item.id, item.quantity, -1)} className="qty-btn" type="button">
                    <Minus size={14} />
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button onClick={() => handleQuantityUpdate(item.id, item.quantity, 1)} className="qty-btn" type="button">
                    <Plus size={14} />
                  </button>
                </div>
                
                <span className="cart-item-subtotal">
                  ${(item.menuItemPrice * item.quantity).toFixed(2)}
                </span>
                
                <button onClick={() => removeFromCart(item.id)} className="btn-delete-item" title="Remove item">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary & Checkout Form */}
        <aside className="cart-summary-section">
          <div className="glass-card summary-card">
            <h3>Order Summary</h3>
            
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            
            <div className="summary-row">
              <span className="delivery-label">
                <Truck size={16} /> Delivery Fee
              </span>
              <span>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
            </div>
            {subtotal < 30 && (
              <p className="delivery-tip-txt">Add ${(30 - subtotal).toFixed(2)} more for FREE delivery!</p>
            )}
            
            <div className="summary-divider"></div>
            
            <div className="summary-row total-row">
              <span>Total</span>
              <span className="total-amount-txt">${total.toFixed(2)}</span>
            </div>

            <form onSubmit={handleCheckout} className="checkout-form">
              <h3>Checkout Details</h3>
              
              <div className="input-group">
                <label className="input-label" htmlFor="address">Delivery Address</label>
                <div className="input-with-icon">
                  <MapPin size={18} className="field-icon" />
                  <input
                    type="text"
                    id="address"
                    className="form-input"
                    placeholder="Enter your street address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="phone">Phone Number</label>
                <div className="input-with-icon">
                  <Phone size={18} className="field-icon" />
                  <input
                    type="tel"
                    id="phone"
                    className="form-input"
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block checkout-submit-btn" disabled={isSubmitting}>
                <CreditCard size={18} />
                <span>{isSubmitting ? 'Placing Order...' : 'Place Order'}</span>
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Cart;

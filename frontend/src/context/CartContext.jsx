import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!user) {
      setCartItems([]);
      return;
    }
    setLoading(true);
    try {
      const response = await API.get('/cart');
      setCartItems(response.data);
    } catch (error) {
      console.error("Error fetching cart", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (menuItemId, quantity = 1) => {
    if (!user) return { success: false, message: 'Please login first' };
    try {
      await API.post(`/cart/add?menuItemId=${menuItemId}&quantity=${quantity}`);
      await fetchCart();
      return { success: true };
    } catch (error) {
      console.error("Error adding to cart", error);
      return { success: false, message: error.response?.data?.message || 'Error adding item to cart' };
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      await API.put(`/cart/update/${cartItemId}?quantity=${quantity}`);
      await fetchCart();
    } catch (error) {
      console.error("Error updating cart quantity", error);
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      await API.delete(`/cart/remove/${cartItemId}`);
      await fetchCart();
    } catch (error) {
      console.error("Error removing item", error);
    }
  };

  const clearCart = async () => {
    try {
      await API.delete('/cart/clear');
      setCartItems([]);
    } catch (error) {
      console.error("Error clearing cart", error);
    }
  };

  const getCartCount = () => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  };

  const getCartTotal = () => {
    return cartItems.reduce((acc, item) => acc + (item.menuItemPrice * item.quantity), 0);
  };

  return (
    <CartContext.Provider value={{ cartItems, loading, addToCart, updateQuantity, removeFromCart, clearCart, getCartCount, getCartTotal, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

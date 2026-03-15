import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartCount, setCartCount] = useState(0);
  const [cartItems, setCartItems] = useState([]);

  const fetchCart = useCallback(async () => {
    try {
      const response = await api.get('/cart');
      setCartItems(response.data);
      const count = response.data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
    } catch (error) {
      setCartItems([]);
      setCartCount(0);
    }
  }, []);

  const addToCart = useCallback(async (productId, quantity) => {
    const response = await api.post('/cart', { productId, quantity });
    await fetchCart();
    return response;
  }, [fetchCart]);

  const removeFromCart = useCallback(async (cartItemId) => {
    const response = await api.delete(`/cart/${cartItemId}`);
    await fetchCart();
    return response;
  }, [fetchCart]);

  return (
    <CartContext.Provider value={{ cartCount, cartItems, fetchCart, addToCart, removeFromCart }}>
      {children}
    </CartContext.Provider>
  );
};

const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default useCart;

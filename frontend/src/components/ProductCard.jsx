import React, { useState } from 'react';
import { useToast } from './ui/Toast';
import useCart from '../hooks/useCart';
import api from '../services/api';

const ProductCard = ({ product, onOrderSuccess }) => {
  const [showDialog, setShowDialog] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const { showToast } = useToast();
  const { addToCart } = useCart();

  const isLowStock = product.quantity < 10 && product.quantity > 0;

  const handleBuy = async () => {
    setOrdering(true);
    try {
      await api.post('/orders', {
        productId: product.id,
        quantityOrdered: 1,
      });
      setShowDialog(true);
      if (onOrderSuccess) onOrderSuccess();
    } catch (error) {
      const msg = error.response?.data?.error || 'Failed to place order';
      showToast({ title: 'Order Failed', description: msg, variant: 'error' });
    } finally {
      setOrdering(false);
    }
  };

  const handleAddToCart = async () => {
    try {
      await addToCart(product.id, 1);
      showToast({ title: 'Added to Cart', description: `${product.name} added to your cart`, variant: 'success' });
    } catch (error) {
      const msg = error.response?.data?.error || 'Failed to add to cart';
      showToast({ title: 'Error', description: msg, variant: 'error' });
    }
  };

  return (
    <>
      <div className="bg-[#1e1e2e] border border-gray-800 rounded-xl overflow-hidden
        transition-all duration-300 hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/10
        flex flex-col">
        <div className="h-48 bg-[#0f0f0f] overflow-hidden">
          <img
            src={product.imageUrl || '/placeholder.png'}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect fill="%231e1e2e" width="400" height="300"/><text x="50%" y="50%" text-anchor="middle" fill="%236366f1" font-size="20">No Image</text></svg>';
            }}
          />
        </div>

        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-white font-semibold text-lg">{product.name}</h3>
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-indigo-600/20 text-indigo-400">
              {product.category}
            </span>
          </div>

          <p className="text-gray-400 text-sm line-clamp-2 mb-3">{product.description}</p>

          <div className="flex items-center gap-2 mb-3">
            {product.isAvailable ? (
              <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-600/20 text-green-400">
                Available
              </span>
            ) : (
              <span className="text-xs font-medium px-2 py-1 rounded-full bg-red-600/20 text-red-400">
                Not Available
              </span>
            )}
            {isLowStock && (
              <span className="text-xs font-medium px-2 py-1 rounded-full bg-amber-600/20 text-amber-400">
                ⚠ Low Stock
              </span>
            )}
          </div>

          <div className="mt-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="text-2xl font-bold text-white">${product.price}</span>
              <span className="text-gray-400 text-sm">{product.quantity} units left</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleBuy}
                disabled={!product.isAvailable || ordering}
                className="flex-1 py-2.5 rounded-lg font-medium text-sm transition-all duration-200
                  disabled:opacity-50 disabled:cursor-not-allowed
                  bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {ordering ? 'Placing...' : 'Buy'}
              </button>
              <button
                onClick={handleAddToCart}
                disabled={!product.isAvailable}
                className="flex-1 py-2.5 rounded-lg font-medium text-sm transition-all duration-200
                  disabled:opacity-50 disabled:cursor-not-allowed
                  bg-gray-800 hover:bg-gray-700 text-gray-300"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>

      {showDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1e1e2e] border border-gray-700 rounded-xl p-8 max-w-sm mx-4 text-center shadow-2xl">
            <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-white text-xl font-bold mb-2">Order Placed Successfully!</h3>
            <p className="text-gray-400 mb-6">Your order for {product.name} has been confirmed.</p>
            <button
              onClick={() => setShowDialog(false)}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg 
                font-medium transition-all duration-200"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductCard;

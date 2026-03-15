import React, { useState, useEffect } from 'react';
import { ParallaxBanner } from 'react-scroll-parallax';
import Navbar from '../components/Navbar';
import AddProductModal from '../components/AddProductModal';
import EditProductModal from '../components/EditProductModal';
import { useToast } from '../components/ui/Toast';
import api from '../services/api';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await api.get('/inventory');
      setProducts(response.data);
    } catch (error) {
      showToast({ title: 'Error', description: 'Failed to load inventory', variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    try {
      await api.delete(`/inventory/${selectedProduct.id}`);
      showToast({ title: 'Deleted', description: 'Product deleted successfully', variant: 'success' });
      fetchProducts();
    } catch (error) {
      const msg = error.response?.data?.error || 'Failed to delete product';
      showToast({ title: 'Error', description: msg, variant: 'error' });
    } finally {
      setShowDeleteDialog(false);
      setSelectedProduct(null);
    }
  };

  const isLowStock = (product) => product.quantity < product.maxQuantity * 0.2;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f]">
        <Navbar />
        <div className="flex items-center justify-center h-[80vh]">
          <div className="flex flex-col items-center gap-4">
            <svg className="animate-spin h-10 w-10 text-indigo-500" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-gray-400">Loading inventory...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Navbar />

      <ParallaxBanner
        layers={[
          {
            speed: -20,
            children: (
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/90 to-teal-600/90" />
            ),
          },
        ]}
        className="h-48"
      >
        <div className="absolute inset-0 flex items-center">
          <div className="max-w-7xl mx-auto px-4 w-full">
            <h1 className="text-4xl font-bold text-white">Inventory Management</h1>
            <p className="text-emerald-200 mt-2">Manage your product catalog</p>
          </div>
        </div>
      </ParallaxBanner>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-end mb-6">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg
              font-medium transition-all duration-200 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Product
          </button>
        </div>

        <div className="bg-[#1e1e2e] border border-gray-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Product ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Product Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Units Sold
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      No products in inventory
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr
                      key={product.id}
                      className={`transition-colors ${
                        isLowStock(product)
                          ? 'bg-red-600/10 hover:bg-red-600/20'
                          : 'hover:bg-gray-800/50'
                      }`}
                    >
                      <td className="px-6 py-4 text-sm text-indigo-400 font-mono">#{product.id}</td>
                      <td className="px-6 py-4 text-sm text-white font-medium">
                        {product.name}
                        {isLowStock(product) && (
                          <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-red-600/20 text-red-400">
                            Low Stock
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-600/20 text-indigo-400">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">${product.price}</td>
                      <td className={`px-6 py-4 text-sm font-medium ${
                        isLowStock(product) ? 'text-red-400' : 'text-gray-300'
                      }`}>
                        {product.quantity}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">{product.totalUnitsSold}</td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setSelectedProduct(product); setShowEditModal(true); }}
                            className="px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-400 
                              rounded-lg text-xs font-medium transition-all duration-200"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => { setSelectedProduct(product); setShowDeleteDialog(true); }}
                            className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/40 text-red-400 
                              rounded-lg text-xs font-medium transition-all duration-200"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AddProductModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={fetchProducts}
      />

      <EditProductModal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setSelectedProduct(null); }}
        onSuccess={fetchProducts}
        product={selectedProduct}
      />

      {showDeleteDialog && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1e1e2e] border border-gray-700 rounded-xl p-6 max-w-sm mx-4 shadow-2xl">
            <h3 className="text-white text-lg font-bold mb-2">Delete Product</h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete <span className="text-white font-medium">{selectedProduct.name}</span>?
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => { setShowDeleteDialog(false); setSelectedProduct(null); }}
                className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg 
                  font-medium transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg 
                  font-medium transition-all duration-200"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;

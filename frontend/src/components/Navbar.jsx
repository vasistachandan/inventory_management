import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import CartIcon from './CartIcon';

const Navbar = () => {
  const { role, username, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-[#1e1e2e] border-b border-gray-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate(role === 'ADMIN' ? '/dashboard' : '/buy')}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">TU</span>
            </div>
            <span className="text-white font-bold text-lg hidden sm:block">Inventory</span>
          </div>

          <div className="flex items-center gap-1">
            {role === 'ADMIN' && (
              <>
                <button
                  onClick={() => navigate('/dashboard')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    ${isActive('/dashboard')
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => navigate('/inventory')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    ${isActive('/inventory')
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                >
                  Inventory Management
                </button>
              </>
            )}
            {role === 'CUSTOMER' && (
              <button
                onClick={() => navigate('/buy')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${isActive('/buy')
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
              >
                Buy
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            {role === 'CUSTOMER' && <CartIcon />}
            <span className="text-gray-400 text-sm hidden md:block">
              Logged in as: <span className="text-indigo-400 font-medium">{role}</span>
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-gray-800 hover:bg-red-600 text-gray-300 hover:text-white 
                rounded-lg text-sm font-medium transition-all duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

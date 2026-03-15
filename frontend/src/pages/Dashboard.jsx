import React, { useState, useEffect } from 'react';
import { ParallaxBanner } from 'react-scroll-parallax';
import Navbar from '../components/Navbar';
import SummaryCard from '../components/SummaryCard';
import RevenueChart from '../components/RevenueChart';
import StockChart from '../components/StockChart';
import { useToast } from '../components/ui/Toast';
import api from '../services/api';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [stockData, setStockData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [summaryRes, ordersRes, revenueRes, stockRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/dashboard/recent-orders'),
        api.get('/dashboard/revenue-chart'),
        api.get('/dashboard/stock-chart'),
      ]);
      setSummary(summaryRes.data);
      setRecentOrders(ordersRes.data);
      setRevenueData(revenueRes.data);
      setStockData(stockRes.data);
    } catch (error) {
      showToast({ title: 'Error', description: 'Failed to load dashboard data', variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (ts) => {
    if (!ts) return '-';
    const date = new Date(ts);
    return date.toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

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
            <p className="text-gray-400">Loading dashboard...</p>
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
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/90 to-blue-600/90" />
            ),
          },
        ]}
        className="h-48"
      >
        <div className="absolute inset-0 flex items-center">
          <div className="max-w-7xl mx-auto px-4 w-full">
            <h1 className="text-4xl font-bold text-white">Inventory Dashboard</h1>
            <p className="text-indigo-200 mt-2">Real-time overview of your inventory system</p>
          </div>
        </div>
      </ParallaxBanner>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {summary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <SummaryCard
              title="Total Items"
              value={summary.totalItems}
              color="#3b82f6"
              icon="📦"
            />
            <SummaryCard
              title="Total Units Sold"
              value={summary.totalUnitsSold}
              color="#22c55e"
              icon="📈"
            />
            <SummaryCard
              title="Total Revenue"
              value={`$${Number(summary.totalRevenue).toFixed(2)}`}
              color="#6366f1"
              icon="💰"
            />
            <SummaryCard
              title="Low Stock Items"
              value={summary.lowStockCount}
              color="#ef4444"
              icon="⚠️"
              isAlert={summary.lowStockCount > 0}
            />
          </div>
        )}

        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4">Recent Activity Log</h2>
          <div className="bg-[#1e1e2e] border border-gray-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Product Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Qty Remaining
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                        No orders yet
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr key={order.orderId} className="hover:bg-gray-800/50 transition-colors">
                        <td className="px-6 py-4 text-sm text-indigo-400 font-mono">
                          #{order.orderId}
                        </td>
                        <td className="px-6 py-4 text-sm text-white">{order.productName}</td>
                        <td className="px-6 py-4 text-sm text-gray-300">{order.quantityRemaining}</td>
                        <td className="px-6 py-4 text-sm text-gray-400">
                          {formatTimestamp(order.orderTimestamp)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RevenueChart data={revenueData} />
          <StockChart data={stockData} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

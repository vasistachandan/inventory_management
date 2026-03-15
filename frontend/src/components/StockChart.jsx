import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const StockChart = ({ data }) => {
  const barColors = data.map((d) =>
    d.quantity < d.maxQuantity * 0.2 ? '#ef4444' : '#6366f1'
  );

  const chartData = {
    labels: data.map((d) => d.productName),
    datasets: [
      {
        label: 'Current Stock',
        data: data.map((d) => d.quantity),
        backgroundColor: barColors,
        borderColor: barColors.map((c) => c === '#ef4444' ? '#dc2626' : '#4f46e5'),
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: 'Max Capacity',
        data: data.map((d) => d.maxQuantity),
        backgroundColor: 'rgba(100, 116, 139, 0.2)',
        borderColor: 'rgba(100, 116, 139, 0.4)',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#94a3b8', font: { size: 12 } },
      },
      title: {
        display: true,
        text: 'Stock Levels by Product',
        color: '#e2e8f0',
        font: { size: 16, weight: 'bold' },
      },
      tooltip: {
        backgroundColor: '#1e1e2e',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: '#6366f1',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b' },
        grid: { color: 'rgba(100, 116, 139, 0.1)' },
      },
      y: {
        ticks: { color: '#64748b' },
        grid: { color: 'rgba(100, 116, 139, 0.1)' },
      },
    },
  };

  return (
    <div className="bg-[#1e1e2e] border border-gray-800 rounded-xl p-6">
      <div style={{ height: '350px' }}>
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
};

export default StockChart;

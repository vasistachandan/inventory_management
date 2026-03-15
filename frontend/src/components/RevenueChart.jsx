import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const RevenueChart = ({ data }) => {
  const chartData = {
    labels: data.map((d) => d.date),
    datasets: [
      {
        label: 'Revenue ($)',
        data: data.map((d) => d.revenue),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#6366f1',
        pointHoverBackgroundColor: '#818cf8',
        pointHoverBorderColor: '#818cf8',
        pointRadius: 4,
        pointHoverRadius: 6,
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
        text: 'Revenue (Last 30 Days)',
        color: '#e2e8f0',
        font: { size: 16, weight: 'bold' },
      },
      tooltip: {
        backgroundColor: '#1e1e2e',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: '#6366f1',
        borderWidth: 1,
        callbacks: {
          label: (ctx) => `Revenue: $${Number(ctx.parsed.y).toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', maxRotation: 45 },
        grid: { color: 'rgba(100, 116, 139, 0.1)' },
      },
      y: {
        ticks: {
          color: '#64748b',
          callback: (value) => '$' + value,
        },
        grid: { color: 'rgba(100, 116, 139, 0.1)' },
      },
    },
  };

  return (
    <div className="bg-[#1e1e2e] border border-gray-800 rounded-xl p-6">
      <div style={{ height: '350px' }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
};

export default RevenueChart;

import React from 'react';

const SummaryCard = ({ title, value, color, icon, isAlert }) => {
  const bgClass = isAlert ? 'bg-red-600/20 border-red-500' : 'bg-[#1e1e2e] border-gray-800';
  const textColor = isAlert ? 'text-red-400' : 'text-white';

  return (
    <div className={`${bgClass} border rounded-xl p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium">{title}</p>
          <p className={`${textColor} text-3xl font-bold mt-2`}>{value}</p>
        </div>
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}20` }}
        >
          <span className="text-2xl">{icon}</span>
        </div>
      </div>
    </div>
  );
};

export default SummaryCard;

import React from 'react';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ title, children, className = '', action }) => {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-all duration-300 ease-in-out ${className}`}>
      {(title || action) && (
        <div className="px-6 py-4 border-b border-gray-50 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
          {title && <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 font-display">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-6 text-gray-800 dark:text-gray-200">
        {children}
      </div>
    </div>
  );
};
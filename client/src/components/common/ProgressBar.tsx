import React from 'react';

interface ProgressBarProps {
  progress: number;
  colorClass?: string;
  heightClass?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ 
  progress, 
  colorClass = 'bg-emerald-500',
  heightClass = 'h-2.5'
}) => {
  // Ensure progress is between 0 and 100
  const validProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={`w-full bg-gray-200 rounded-full ${heightClass}`}>
      <div 
        className={`${colorClass} ${heightClass} rounded-full transition-all duration-500 ease-in-out`} 
        style={{ width: `${validProgress}%` }}
      ></div>
    </div>
  );
};

export default ProgressBar;

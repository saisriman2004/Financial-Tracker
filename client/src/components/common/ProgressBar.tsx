import React from 'react';

interface ProgressBarProps {
  progress: number;
  colorClass?: string;
  heightClass?: string;
  animated?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  colorClass = 'bg-indigo-500',
  heightClass = 'h-2.5',
  animated = true,
}) => {
  const validProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={`w-full bg-gray-200/60 dark:bg-white/8 rounded-full ${heightClass} overflow-hidden`}>
      <div
        className={`${colorClass} ${heightClass} rounded-full ${animated ? 'transition-all duration-700 ease-out' : ''}`}
        style={{ width: `${validProgress}%` }}
        role="progressbar"
        aria-valuenow={validProgress}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  );
};

export default ProgressBar;

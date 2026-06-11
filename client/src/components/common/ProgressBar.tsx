import React from 'react';

interface ProgressBarProps {
  progress: number;
  colorClass?: string;
  heightClass?: string;
  animated?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  colorClass = 'bg-white/70',
  heightClass = 'h-2',
  animated = true,
}) => {
  const valid = Math.min(Math.max(progress, 0), 100);
  return (
    <div className={`w-full bg-white/8 rounded-full ${heightClass} overflow-hidden`}>
      <div
        className={`${colorClass} ${heightClass} rounded-full ${animated ? 'transition-all duration-700 ease-out' : ''}`}
        style={{ width: `${valid}%` }}
        role="progressbar"
        aria-valuenow={valid}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  );
};

export default ProgressBar;

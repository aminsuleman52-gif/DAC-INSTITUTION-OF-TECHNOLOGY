import React from 'react';

export const SkeletonLoader: React.FC<{ count?: number; className?: string }> = ({ count = 1, className = '' }) => {
  return (
    <div className="space-y-2 w-full animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className={`h-4 bg-slate-800/60 rounded-md ${className}`} />
      ))}
    </div>
  );
};
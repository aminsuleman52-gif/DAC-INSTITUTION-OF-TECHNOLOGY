import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'cyan' | 'emerald' | 'gold' | 'slate';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'cyan',
  children,
  className = '',
  ...props
}) => {
  const variants = {
    cyan: 'bg-[#00C2FF]/10 text-[#00C2FF] border-[#00C2FF]/30',
    emerald: 'bg-[#16E0BD]/10 text-[#16E0BD] border-[#16E0BD]/30',
    gold: 'bg-[#E5A93C]/10 text-[#E5A93C] border-[#E5A93C]/30',
    slate: 'bg-slate-800 text-slate-300 border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

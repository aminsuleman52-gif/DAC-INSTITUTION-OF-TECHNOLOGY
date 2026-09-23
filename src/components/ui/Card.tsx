import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverable = true,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`rounded-2xl bg-[#0F2B48]/60 border border-slate-800 p-6 backdrop-blur-sm ${
        hoverable ? 'hover:border-[#00C2FF]/30 hover:shadow-lg hover:shadow-[#00C2FF]/10 transition-all duration-300' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

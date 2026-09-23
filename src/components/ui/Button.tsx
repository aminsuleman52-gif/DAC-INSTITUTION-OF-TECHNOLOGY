import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-75 active:scale-[0.98] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#00C2FF]/50 disabled:opacity-50 disabled:pointer-events-none';
  
  const variants = {
    primary: 'bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold hover:shadow-lg hover:shadow-[#00C2FF]/20 hover:scale-[1.02]',
    secondary: 'bg-[#0F2B48] text-white hover:bg-[#13375c] border border-slate-700',
    outline: 'border border-[#00C2FF]/50 text-[#00C2FF] hover:bg-[#00C2FF]/10',
    ghost: 'text-slate-300 hover:text-white hover:bg-slate-800/50',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

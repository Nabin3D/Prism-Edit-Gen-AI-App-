import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  hoverEffect = false 
}) => {
  return (
    <div 
      className={`
        bg-glass-100 
        backdrop-blur-xl 
        border border-glass-border 
        rounded-2xl 
        shadow-xl
        ${hoverEffect ? 'transition-transform duration-300 hover:scale-[1.02] hover:bg-glass-200' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
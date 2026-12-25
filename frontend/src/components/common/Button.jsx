import React from 'react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  type = 'button',
  className = '',
  icon: Icon,
  iconPosition = 'left',
  magnetic, // accepted for backwards compatibility
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold transition-all duration-150 rounded-[2px] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent whitespace-nowrap cursor-pointer group';

  const variants = {
    primary:
      'bg-[#2448D8] hover:bg-[#1C39B0] text-white border-[1.5px] border-borderStrong shadow-panel-sm hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0',
    charcoal:
      'bg-charcoal hover:bg-[#2448D8] text-white border-[1.5px] border-borderStrong shadow-panel-sm hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0',
    accent:
      'bg-[#2448D8] hover:bg-[#1C39B0] text-white border-[1.5px] border-borderStrong shadow-panel-sm hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0',
    secondary:
      'bg-surface hover:bg-secondary text-textPrimary border-[1.5px] border-borderStrong shadow-panel-sm hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0',
    ghost:
      'bg-transparent hover:bg-secondary text-textSecondary hover:text-textPrimary border border-transparent',
    outline:
      'bg-transparent border-[1.5px] border-borderStrong hover:bg-secondary text-textPrimary',
    danger:
      'bg-danger hover:opacity-90 text-white border-[1.5px] border-borderStrong shadow-panel-sm',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-5 py-3 gap-2',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseClasses} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {Icon && iconPosition === 'left' && (
        <Icon className="w-4 h-4 stroke-[2] shrink-0" />
      )}
      <span>{children}</span>
      {Icon && iconPosition === 'right' && (
        <Icon className="w-4 h-4 stroke-[2] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
      )}
    </button>
  );
}

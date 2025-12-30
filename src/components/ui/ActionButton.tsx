import React from 'react';

interface ActionButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit';
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}

const baseStyles =
  'inline-flex items-center justify-center rounded-lg transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 font-medium select-none bg-transparent text-inherit';

const variantStyles: Record<string, string> = {
  primary:
    'bg-pink-500 text-white hover:bg-pink-600 focus:ring-pink-400',
  secondary:
    'bg-neutral-200 text-neutral-900 hover:bg-neutral-300 focus:ring-neutral-400 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700',
  ghost:
    'bg-transparent text-pink-600 hover:bg-pink-50 focus:ring-pink-300 dark:text-pink-400 dark:hover:bg-pink-950',
  danger:
    'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
};

const sizeStyles: Record<string, string> = {
  sm: 'px-3 py-1.5 text-sm min-w-[64px]',
  md: 'px-5 py-2 text-base min-w-[96px]',
  lg: 'px-7 py-3 text-lg min-w-[128px]',
};

export const ActionButton: React.FC<ActionButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  children,
}) => {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      className={[
        baseStyles,
        sizeStyles[size],
        variantStyles[variant],
        isDisabled ? 'pointer-events-none opacity-60' : '',
        className,
      ].join(' ')}
      disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
      tabIndex={0}
    >
      {loading ? (
        <span className="flex items-center justify-center w-full">
          <span
            className="animate-spin"
            style={{
              display: 'inline-block',
              width: 16,
              height: 16,
              border: '2px solid currentColor',
              borderRightColor: 'transparent',
              borderRadius: '50%',
            }}
          />
        </span>
      ) : (
        children
      )}
    </button>
  );
};

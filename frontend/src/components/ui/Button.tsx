import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type ButtonVariant =
  | 'primary'
  | 'success'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  leftIcon?: string;
  rightIcon?: string;
  fullWidth?: boolean;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'clay-btn-primary',
  success: 'clay-btn-success',
  secondary: 'clay-btn-secondary',
  outline: 'clay-btn-outline',
  ghost: 'clay-btn-ghost',
  danger: 'clay-btn-danger',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-4 text-[0.875rem] rounded-[var(--radius-control)] gap-1.5',
  md: 'min-h-11 px-5 text-[0.9375rem] rounded-[var(--radius-control)] gap-2',
  lg: 'min-h-12 px-6 text-[1rem] rounded-[var(--radius-control)] gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'clay-btn inline-flex items-center justify-center font-semibold select-none whitespace-nowrap',
        'disabled:opacity-55',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? (
        <i className="bx bx-loader-alt kt-spin text-[1.15em]" aria-hidden="true" />
      ) : (
        leftIcon && <i className={cn('bx text-[1.15em]', leftIcon)} aria-hidden="true" />
      )}
      <span>{loading && loadingText ? loadingText : children}</span>
      {!loading && rightIcon && (
        <i className={cn('bx text-[1.15em]', rightIcon)} aria-hidden="true" />
      )}
    </button>
  );
}

import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type CardVariant = 'ceramic' | 'sky' | 'mint' | 'butter';
export type CardPadding = 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  interactive?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  ceramic: 'kt-card',
  sky: 'kt-card kt-card-sky',
  mint: 'kt-card kt-card-mint',
  butter: 'kt-card kt-card-butter',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  variant = 'ceramic',
  padding = 'md',
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        interactive && 'kt-card-interactive',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

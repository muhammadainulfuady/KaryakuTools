import { cn } from '../../utils/cn';

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-[var(--radius-sm)] bg-[var(--bg-subtle)] border border-[var(--border-default)]/50',
        className,
      )}
    />
  );
}

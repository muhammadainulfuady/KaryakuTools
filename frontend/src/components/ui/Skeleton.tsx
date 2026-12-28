import { cn } from '../../utils/cn';

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-[10px] border-[1.5px] border-[var(--border-default)] bg-[var(--bg-subtle)]',
        className,
      )}
    />
  );
}

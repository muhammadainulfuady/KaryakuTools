import { useTheme } from '../../hooks/useTheme';
import { cn } from '../../utils/cn';

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      aria-pressed={isDark}
      className={cn(
        'clay-btn clay-btn-outline inline-flex items-center justify-center gap-2 min-h-11 min-w-11 px-3.5 rounded-[var(--radius-control)] text-[0.875rem] font-semibold',
        className,
      )}
    >
      <i
        className={cn('bx text-[1.15rem]', isDark ? 'bx-sun' : 'bx-moon')}
        aria-hidden="true"
      />
      <span>{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>
    </button>
  );
}

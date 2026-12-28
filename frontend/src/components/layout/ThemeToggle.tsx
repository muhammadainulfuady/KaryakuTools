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
        'inline-flex items-center justify-center gap-2 min-h-11 min-w-11 px-3 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[0.875rem] font-medium hover:bg-[var(--bg-subtle)] active:bg-[var(--bg-hover)] transition-colors duration-150',
        className,
      )}
    >
      <i
        className={cn('bx text-[1.15rem]', isDark ? 'bx-sun' : 'bx-moon')}
        aria-hidden="true"
      />
      <span className="hidden sm:inline">{isDark ? 'Terang' : 'Gelap'}</span>
    </button>
  );
}

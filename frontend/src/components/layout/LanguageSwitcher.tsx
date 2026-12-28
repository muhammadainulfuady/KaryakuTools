import { useLanguage, type Language } from '../../i18n';
import { cn } from '../../utils/cn';

const OPTIONS: readonly { code: Language; label: string; ariaLabel: string }[] = [
  { code: 'en', label: 'EN', ariaLabel: 'Switch to English' },
  { code: 'id', label: 'ID', ariaLabel: 'Ganti ke Bahasa Indonesia' },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.nav.languageGroupAria}
      style={{ boxShadow: 'var(--shadow-control-sm)' }}
      className={cn(
        'inline-flex items-center p-0.5 rounded-[var(--radius-control)] border-2 border-[var(--ink-border)] bg-[var(--bg-subtle)]',
        className,
      )}
    >
      {OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code)}
            aria-pressed={active}
            aria-label={opt.ariaLabel}
            className={cn(
              'inline-flex items-center justify-center min-h-9 min-w-10 px-2.5 rounded-[9px] text-[0.75rem] font-extrabold tracking-wide transition-colors duration-100',
              active
                ? 'bg-[#2563eb] text-[#ffffff] border border-[var(--ink-border)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

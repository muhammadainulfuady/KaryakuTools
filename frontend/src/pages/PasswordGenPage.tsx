import { useCallback, useMemo, useState } from 'react';
import { ToolPageShell } from '../components/tools/ToolPageShell';
import {
  Badge,
  Button,
  Card,
  CopyButton,
  Slider,
  Switch,
} from '../components/ui';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import {
  evaluatePasswordStrength,
  generatePassword,
  generatePasswordBatch,
  type PasswordOptions,
  type PasswordStrengthLevel,
} from '../engines/passwordGen';
import { useLanguage } from '../i18n';

const PASSWORD_TOOL = TOOLS_CATALOG.find((item) => item.id === 'password')!;

const DEFAULT_OPTIONS: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
};

const STRENGTH_COLOR: Record<PasswordStrengthLevel, string> = {
  weak: '#e11d48',
  fair: '#d97706',
  strong: '#2563eb',
  'very-strong': '#15803d',
};

const STRENGTH_BADGE: Record<PasswordStrengthLevel, 'error' | 'warning' | 'info' | 'success'> = {
  weak: 'error',
  fair: 'warning',
  strong: 'info',
  'very-strong': 'success',
};

export function PasswordGenPage() {
  const { language } = useLanguage();
  const isId = language === 'id';

  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS);
  const [password, setPassword] = useState<string>(() => generatePassword(DEFAULT_OPTIONS));
  const [batch, setBatch] = useState<string[]>([]);

  const strength = useMemo(() => evaluatePasswordStrength(options), [options]);

  const strengthLabel = useMemo(() => {
    const map: Record<PasswordStrengthLevel, { id: string; en: string }> = {
      weak: { id: 'Lemah', en: 'Weak' },
      fair: { id: 'Cukup', en: 'Fair' },
      strong: { id: 'Kuat', en: 'Strong' },
      'very-strong': { id: 'Sangat Kuat', en: 'Very Strong' },
    };
    return map[strength.level][language];
  }, [strength.level, language]);

  const updateOptions = useCallback((patch: Partial<PasswordOptions>) => {
    setOptions((prev) => {
      const next: PasswordOptions = { ...prev, ...patch };
      const hasAnySet = next.uppercase || next.lowercase || next.numbers || next.symbols;
      if (!hasAnySet) {
        return prev;
      }
      setPassword(generatePassword(next));
      setBatch([]);
      return next;
    });
  }, []);

  function handleRegenerate() {
    setPassword(generatePassword(options));
    if (batch.length > 0) {
      setBatch(generatePasswordBatch(options, 5));
    }
  }

  function handleGenerateBatch() {
    setBatch(generatePasswordBatch(options, 5));
  }

  const activeSetCount = [
    options.uppercase,
    options.lowercase,
    options.numbers,
    options.symbols,
  ].filter(Boolean).length;

  return (
    <ToolPageShell tool={PASSWORD_TOOL}>
      {/* Output card */}
      <Card
        padding="md"
        style={{ backgroundColor: PASSWORD_TOOL.theme.cardBg }}
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[0.875rem] font-bold text-[var(--text-primary)]">
            {isId ? 'Kata sandi acak Anda' : 'Your generated password'}
          </span>
          <Badge variant={STRENGTH_BADGE[strength.level]}>
            {isId ? `Kekuatan: ${strengthLabel}` : `Strength: ${strengthLabel}`}
          </Badge>
        </div>

        <div
          aria-live="polite"
          className="kt-field p-4 bg-[var(--bg-surface)] font-mono-data text-[1.125rem] sm:text-[1.25rem] font-bold text-[var(--text-primary)] break-all select-all"
        >
          {password}
        </div>

        {/* Strength progress strip */}
        <div
          className="h-2.5 w-full rounded-full border-2 border-[var(--ink-border)] bg-[var(--bg-surface)] overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${strength.score}%`,
              backgroundColor: STRENGTH_COLOR[strength.level],
            }}
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <CopyButton
            text={password}
            label={isId ? 'Salin Kata Sandi' : 'Copy Password'}
            copiedLabel={isId ? 'Tersalin' : 'Copied'}
            className="w-full sm:w-auto"
          />

          <Button
            variant="primary"
            size="sm"
            leftIcon="bx-refresh"
            style={{ backgroundColor: PASSWORD_TOOL.theme.buttonBg }}
            onClick={handleRegenerate}
            className="w-full sm:w-auto"
          >
            {isId ? 'Buat Ulang' : 'Regenerate'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            leftIcon="bx-list-ul"
            onClick={handleGenerateBatch}
            className="w-full sm:w-auto"
          >
            {isId ? 'Buat 5 Sekaligus' : 'Generate 5 at Once'}
          </Button>
        </div>
      </Card>

      {/* Controls */}
      <Card variant="ceramic" padding="md" className="space-y-5">
        <Slider
          label={isId ? 'Panjang kata sandi' : 'Password length'}
          value={options.length}
          min={8}
          max={128}
          step={1}
          valueDisplay={`${options.length}${isId ? ' karakter' : ' chars'}`}
          onChange={(val) => updateOptions({ length: val })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t-2 border-[var(--border-default)]">
          <Switch
            label={isId ? 'Huruf Besar (A-Z)' : 'Uppercase (A-Z)'}
            checked={options.uppercase}
            disabled={options.uppercase && activeSetCount === 1}
            onChange={(checked) => updateOptions({ uppercase: checked })}
          />
          <Switch
            label={isId ? 'Huruf Kecil (a-z)' : 'Lowercase (a-z)'}
            checked={options.lowercase}
            disabled={options.lowercase && activeSetCount === 1}
            onChange={(checked) => updateOptions({ lowercase: checked })}
          />
          <Switch
            label={isId ? 'Angka (0-9)' : 'Numbers (0-9)'}
            checked={options.numbers}
            disabled={options.numbers && activeSetCount === 1}
            onChange={(checked) => updateOptions({ numbers: checked })}
          />
          <Switch
            label={isId ? 'Simbol (!@#$%)' : 'Symbols (!@#$%)'}
            checked={options.symbols}
            disabled={options.symbols && activeSetCount === 1}
            onChange={(checked) => updateOptions({ symbols: checked })}
          />
        </div>

        <div className="pt-2 border-t-2 border-[var(--border-default)]">
          <Switch
            label={
              isId
                ? 'Hindari karakter mirip (0, O, 1, l, I)'
                : 'Avoid similar characters (0, O, 1, l, I)'
            }
            checked={options.excludeAmbiguous}
            onChange={(checked) => updateOptions({ excludeAmbiguous: checked })}
          />
        </div>
      </Card>

      {/* Batch list */}
      {batch.length > 0 && (
        <Card variant="ceramic" padding="md" className="space-y-3">
          <h2 className="m-0">
            {isId ? '5 Pilihan Kata Sandi Lainnya' : '5 More Password Options'}
          </h2>
          <div className="space-y-2.5">
            {batch.map((item, idx) => (
              <div
                key={`${idx}-${item}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-[12px] border-2 border-[var(--ink-border)] bg-[var(--bg-subtle)]"
              >
                <span className="font-mono-data text-[0.9375rem] font-semibold text-[var(--text-primary)] break-all select-all">
                  {item}
                </span>
                <CopyButton
                  text={item}
                  label={isId ? 'Salin' : 'Copy'}
                  copiedLabel={isId ? 'Tersalin' : 'Copied'}
                  className="w-full sm:w-auto shrink-0"
                />
              </div>
            ))}
          </div>
        </Card>
      )}
    </ToolPageShell>
  );
}

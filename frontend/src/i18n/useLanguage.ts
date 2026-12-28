import { useContext } from 'react';
import {
  LanguageContext,
  type Language,
  type LanguageContextValue,
  type LocalizedText,
} from './languageContext';
import { TRANSLATIONS, type AppTranslations } from './translations';

export interface UseLanguageResult extends LanguageContextValue {
  t: AppTranslations;
  pick: (text: LocalizedText) => string;
}

export function useLanguage(): UseLanguageResult {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider.');
  }
  const t = TRANSLATIONS[ctx.language];
  const pick = (text: LocalizedText) => text[ctx.language];
  return { ...ctx, t, pick };
}

export function pickLocalized(text: LocalizedText, language: Language): string {
  return text[language];
}

import { createContext } from 'react';

export type Language = 'en' | 'id';

export interface LocalizedText {
  readonly en: string;
  readonly id: string;
}

export interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

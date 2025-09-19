export const LANGUAGES = {
  ZH: "zh",
  EN: "en",
} as const;

export type Locale = (typeof LANGUAGES)[keyof typeof LANGUAGES];

export const LANGUAGE_LABELS: Record<Locale, string> = {
  zh: "中文",
  en: "English",
};

export const SUPPORTED_LOCALES: Locale[] = Object.values(LANGUAGES);

export const langs = SUPPORTED_LOCALES.map((value) => ({
  label: LANGUAGE_LABELS[value],
  value,
}));

export const DEFAULT_LANG: Locale = LANGUAGES.ZH;

export function isSupportedLocale(
  locale: string | null | undefined,
): locale is Locale {
  return SUPPORTED_LOCALES.includes(locale as Locale);
}

export function normalizeLocale(locale: string | null | undefined): Locale {
  if (isSupportedLocale(locale)) {
    return locale;
  }

  return DEFAULT_LANG;
}

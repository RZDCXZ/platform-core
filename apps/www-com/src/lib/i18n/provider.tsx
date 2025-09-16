"use client";

import { I18nProvider as LinguiProvider } from "@lingui/react";
import React, { createContext, useContext } from "react";

import { DEFAULT_LANG, i18n, LANGUAGES, switchLang } from "./utils";

interface I18nProviderProps {
  lang: string;
  children: React.ReactNode;
}

export type LangCode = typeof LANGUAGES[keyof typeof LANGUAGES];
// 创建语言上下文
const LangContext = createContext<LangCode>(DEFAULT_LANG);
export function I18nProvider({
  lang = DEFAULT_LANG,
  children,
}: I18nProviderProps): React.ReactNode {
  switchLang(lang);

  return (
    <LangContext.Provider value={lang as LangCode}>
      <LinguiProvider i18n={i18n}>{children}</LinguiProvider>
    </LangContext.Provider>
  );
}

/**
 * 获取当前语言的 Hook
 * @returns 当前语言码
 */
export function useLang(): LangCode {
  const context = useContext(LangContext);

  if (context === undefined) {
    throw new Error("useLang must be used within an I18nProvider");
  }

  return context;
}

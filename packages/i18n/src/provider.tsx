"use client";

import React from "react";

import { I18nProvider as LinguiProvider } from "@lingui/react";

import { i18n, DEFAULT_LANG, switchLang } from "./utils";

interface I18nProviderProps {
  lang: string;
  children: React.ReactNode;
}

export function I18nProvider({
  lang = DEFAULT_LANG,
  children,
}: I18nProviderProps): React.ReactNode {
  switchLang(lang);

  return <LinguiProvider i18n={i18n}>{children}</LinguiProvider>;
}

import { I18n, Messages, setupI18n, i18n as coreI18n } from "@lingui/core";
import { setI18n } from "@lingui/react/server";
import { cache } from "react";

import { Locale, normalizeLocale } from "./utils";

const loadCatalog = cache(async (locale: Locale): Promise<Messages> => {
  const catalogModule = await import(`../../locales/${locale}/messages.ts`);
  return catalogModule.messages;
});

function createI18n(locale: Locale, messages: Messages): I18n {
  const instance = setupI18n({
    locale,
    messages: {
      [locale]: messages,
    },
  });

  instance.activate(locale);
  coreI18n.load(locale, messages);
  coreI18n.activate(locale);

  return instance;
}

export async function initLingui(localeInput: string | null | undefined) {
  const locale = normalizeLocale(localeInput);
  const messages = await loadCatalog(locale);
  const i18n = createI18n(locale, messages);

  setI18n(i18n);

  return {
    locale,
    i18n,
    messages,
  };
}

export async function getI18n(localeInput: string | null | undefined) {
  const locale = normalizeLocale(localeInput);
  const messages = await loadCatalog(locale);
  const i18n = createI18n(locale, messages);

  return {
    locale,
    i18n,
  };
}

export async function getMessages(localeInput: string | null | undefined) {
  const locale = normalizeLocale(localeInput);
  const messages = await loadCatalog(locale);

  return {
    locale,
    messages,
  };
}

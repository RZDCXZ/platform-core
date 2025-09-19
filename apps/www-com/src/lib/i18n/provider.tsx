"use client";

import { Messages, setupI18n, i18n as coreI18n } from "@lingui/core";
import { I18nProvider as LinguiProvider } from "@lingui/react";
import React, { createContext, useContext, useState } from "react";

import { Locale } from "./utils";

interface I18nProviderProps {
  children: React.ReactNode;
  initialLocale: Locale;
  initialMessages: Messages;
}

const LangContext = createContext<Locale | undefined>(undefined);

export function I18nProvider({
  children,
  initialLocale,
  initialMessages,
}: I18nProviderProps): React.ReactNode {
  const [i18n] = useState(() => {
    const instance = setupI18n({
      locale: initialLocale,
      messages: {
        [initialLocale]: initialMessages,
      },
    });

    instance.load(initialLocale, initialMessages);
    instance.activate(initialLocale);

    coreI18n.load(initialLocale, initialMessages);
    coreI18n.activate(initialLocale);

    return instance;
  });

  return (
    <LangContext.Provider value={initialLocale}>
      <LinguiProvider i18n={i18n}>{children}</LinguiProvider>
    </LangContext.Provider>
  );
}

export function useLang(): Locale {
  const context = useContext(LangContext);

  if (context === undefined) {
    throw new Error("useLang must be used within a I18nProvider");
  }

  return context;
}

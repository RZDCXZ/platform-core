"use client";

import { useState } from "react";

import { createHookedContext } from "@/hooks/create-hooked-context";

const useHook = () => {
  const [language, setLanguage] = useState<string>("zh");
  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
  };
  return { language, handleLanguageChange };
};

const [useBubblePal, BubblePalProvider] = createHookedContext(useHook);

export { BubblePalProvider, useBubblePal };

"use client";

import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";

import { useHome } from "./use-home";

export function HomeToolbar() {
  const { language, handleLanguageChange } = useHome();
  return (
    <OWCToolbar language={language} onLanguageChange={handleLanguageChange} />
  );
}

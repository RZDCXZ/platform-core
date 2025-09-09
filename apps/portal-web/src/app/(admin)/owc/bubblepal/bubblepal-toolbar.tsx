"use client";

import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";

import { useBubblePal } from "./use-bubblepal";

export function BubblePalToolbar() {
  const { language, handleLanguageChange } = useBubblePal();
  return (
    <OWCToolbar language={language} onLanguageChange={handleLanguageChange} />
  );
}

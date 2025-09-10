"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { ProductDetailPage } from "@/features/website-content/types";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { type ProductDetailPageSchemaType } from "./schema";

interface HookProp {
  data: ProductDetailPage;
}

const useHook = ({ data }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
  };

  const form = useForm<ProductDetailPageSchemaType>({
    defaultValues: {
      videoUrl: data.hero?.videoUrl || "",
    },
  });

  return {
    language,
    handleLanguageChange,
    form,
  };
};

const [useBubblePal, BubblePalProvider] = createHookedContext(useHook);

export { BubblePalProvider, useBubblePal };

"use client";

import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";

import { HomePage } from "@/features/website-content/dto";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { HomePageSchemaType } from "./schema";

interface HookProp {
  data: Record<string, HomePage>;
}

const getDefaultValues = (page?: HomePage): HomePageSchemaType => ({
  feature: page?.feature ?? {
    imageMobileUrls: ["", "", "", ""],
    imageWebUrls: ["", "", "", ""],
  },
  hero: page?.hero ?? [
    { bgImgMobileUrl: "", videoUrl: "", bgVideoWebUrl: "" },
    { bgImgMobileUrl: "", videoUrl: "", bgVideoWebUrl: "" },
  ],
});

const useHook = ({ data }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);

  const form = useForm<HomePageSchemaType>({
    defaultValues: getDefaultValues(data[language]),
  });

  const { formState, reset } = form;

  // 切换语言
  const switchLanguage = useCallback(
    (newLang: string) => {
      reset(getDefaultValues(data[newLang]));
      setLanguage(newLang);
    },
    [data, reset],
  );

  // 用户请求切换语言
  const handleLanguageChange = useCallback(
    (newLang: string) => {
      if (newLang === language) return;

      if (formState.isDirty) {
        setPendingLanguage(newLang);
        setShowLanguageChangeDialog(true);
      } else {
        switchLanguage(newLang);
      }
    },
    [language, formState.isDirty, switchLanguage],
  );

  const handleCancelSwitch = useCallback(() => {
    setPendingLanguage(null);
    setShowLanguageChangeDialog(false);
  }, []);

  // 放弃修改 或 保存后切换
  const confirmSwitch = useCallback(() => {
    if (pendingLanguage) {
      switchLanguage(pendingLanguage);
      setPendingLanguage(null);
      setShowLanguageChangeDialog(false);
    }
  }, [pendingLanguage, switchLanguage]);

  return {
    language,
    currentData: data[language],
    form,
    switchLanguage,
    handleLanguageChange,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch: confirmSwitch,
    handleSaveAndSwitch: confirmSwitch,
    showLanguageChangeDialog,
    setShowLanguageChangeDialog,
  };
};

const [useHome, HomeProvider] = createHookedContext(useHook);

export { HomeProvider, useHome };

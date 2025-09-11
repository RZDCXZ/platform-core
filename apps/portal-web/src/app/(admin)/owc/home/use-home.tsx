"use client";

import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";

import { HomePage } from "@/features/website-content/dto";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { HomePageSchemaType } from "./schema";
interface HookProp {
  data: Record<string, HomePage>;
}
const useHook = ({ data }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);
  const [currentData, setCurrentData] = useState<HomePage>(data[language]);
  const form = useForm<HomePageSchemaType>({
    defaultValues: {
      feature: currentData?.feature || {
        imageMobileUrls: ["", "", "", ""],
        imageWebUrls: ["", "", "", ""],
      },
    },
  });
  const { formState, reset } = form;
  const switchLanguage = useCallback(
    (newLang: string) => {
      const newData = data[newLang];
      setCurrentData(newData);
      reset({
        feature: newData?.feature || {
          imageMobileUrls: ["", "", "", ""],
          imageWebUrls: ["", "", "", ""],
        },
      });
      setLanguage(newLang);
    },
    [data, reset],
  );

  const handleLanguageChange = useCallback(
    (lang: string) => {
      const newLang = lang;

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

  const handleDiscardChangesAndSwitch = useCallback(() => {
    if (pendingLanguage) {
      switchLanguage(pendingLanguage);
      setPendingLanguage(null);
      setShowLanguageChangeDialog(false);
    }
  }, [pendingLanguage, switchLanguage]);

  const handleSaveAndSwitch = useCallback(() => {
    if (pendingLanguage) {
      switchLanguage(pendingLanguage);
      setPendingLanguage(null);
      setShowLanguageChangeDialog(false);
    }
  }, [pendingLanguage, switchLanguage]);
  return {
    language,
    currentData,
    handleLanguageChange,
    form,
    showLanguageChangeDialog,
    setShowLanguageChangeDialog,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch,
    handleSaveAndSwitch,
    switchLanguage,
  };
};

const [useHome, HomeProvider] = createHookedContext(useHook);

export { HomeProvider, useHome };

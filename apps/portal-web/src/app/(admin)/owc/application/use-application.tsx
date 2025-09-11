"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";

import { ApplicationPage } from "@/features/website-content/application/types";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { type ApplicationPageSchemaType } from "./schema";

interface HookProp {
  data: Record<string, ApplicationPage>;
}

const useHook = ({ data }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);

  const currentData = data[language];

  const form = useForm<ApplicationPageSchemaType>({
    defaultValues: {
      download: currentData?.qr?.download || "",
      androidUrl: currentData?.download?.androidUrl || "",
      iosUrl: currentData?.download?.iosUrl || "",
    },
  });

  const { formState, reset } = form;

  const switchLanguage = useCallback(
    (newLang: string) => {
      const newData = data[newLang];
      reset({
        download: newData?.qr?.download || "",
        androidUrl: newData?.download?.androidUrl || "",
        iosUrl: newData?.download?.iosUrl || "",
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

const [useApplication, ApplicationProvider] = createHookedContext(useHook);

export { ApplicationProvider, useApplication };

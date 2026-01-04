"use client";

import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";

import { AboutUsPage } from "@/features/website-content/about-us/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { type AboutUsPageSchemaType } from "./schema";
interface HookProp {
  data: Record<string, AboutUsPage>;
  previewEndpoint: string;
}

const useHook = ({ data, previewEndpoint }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);

  const currentData = data[language];
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.owc.aboutUs.edit],
  });

  const form = useForm<AboutUsPageSchemaType>({
    defaultValues: {
      webUrl: currentData?.image?.webUrl || "",
      mobileUrl: currentData?.image?.mobileUrl || "",
    },
    disabled: !canEdit,
  });

  const { formState, reset } = form;

  const switchLanguage = useCallback(
    (newLang: string) => {
      const newData = data[newLang];
      reset({
        webUrl: newData?.image?.webUrl || "",
        mobileUrl: newData?.image?.mobileUrl || "",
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
    previewEndpoint,
    canEdit,
  };
};

const [useAboutUs, AboutUsProvider] = createHookedContext(useHook);

export { AboutUsProvider, useAboutUs };

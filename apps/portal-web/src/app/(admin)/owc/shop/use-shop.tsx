"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";

import { Shop } from "@/features/website-content/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { type ShopSchemaType } from "./schema";

interface HookProp {
  data: Record<string, Shop>;
  wwwEndpoint: string;
}

const useHook = ({ data, wwwEndpoint }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.owc.shop.edit],
  });

  const currentData = data[language];

  const form = useForm<ShopSchemaType>({
    defaultValues: {
      tmallUrl: currentData?.tmallUrl || "",
      tmallQr: currentData?.tmallQr || "",
      tikTokCommand: currentData?.tikTokCommand || "",
      tikTokQr: currentData?.tikTokQr || "",
      officialUrl: currentData?.officialUrl || "",
      officialQr: currentData?.officialQr || "",
    },
    disabled: !canEdit,
  });

  const { formState, reset } = form;

  const switchLanguage = useCallback(
    (newLang: string) => {
      const newData = data[newLang];
      reset({
        tmallUrl: newData?.tmallUrl || "",
        tmallQr: newData?.tmallQr || "",
        tikTokCommand: newData?.tikTokCommand || "",
        tikTokQr: newData?.tikTokQr || "",
        officialUrl: newData?.officialUrl || "",
        officialQr: newData?.officialQr || "",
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
    wwwEndpoint,
    canEdit,
  };
};

const [useShop, ShopProvider] = createHookedContext(useHook);

export { ShopProvider, useShop };

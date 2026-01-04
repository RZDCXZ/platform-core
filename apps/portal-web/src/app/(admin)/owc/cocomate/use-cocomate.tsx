"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";

import { CocomatePage } from "@/features/website-content/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route/permission";

import { type CocomatePageSchemaType } from "./schema";

interface HookProp {
  data: Record<string, CocomatePage>;
  wwwEndpoint: string;
}

const useHook = ({ data, wwwEndpoint }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);

  const currentData = data[language];

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.owc.cocomate.edit],
  });

  const form = useForm<CocomatePageSchemaType>({
    defaultValues: {
      videoUrl: currentData?.hero?.videoUrl || "",
    },
    disabled: !canEdit,
  });

  const { formState, reset } = form;

  const switchLanguage = useCallback(
    (newLang: string) => {
      const newData = data[newLang];
      reset({
        videoUrl: newData?.hero?.videoUrl || "",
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

const [useCocomate, CocomateProvider] = createHookedContext(useHook);

export { CocomateProvider, useCocomate };

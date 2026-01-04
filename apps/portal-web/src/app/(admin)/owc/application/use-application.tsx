"use client";

import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";

import { ApplicationPage } from "@/features/website-content/application/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route/permission";

import { type ApplicationPageSchemaType } from "./schema";

interface HookProp {
  data: Record<string, ApplicationPage>;
  previewEndpoint: string;
}

const useHook = ({ data, previewEndpoint }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.owc.application.edit],
  });

  const currentData = data[language];

  const form = useForm<ApplicationPageSchemaType>({
    defaultValues: {
      download: currentData?.qr?.download || "",
      androidUrl: currentData?.download?.androidUrl || "",
      iosUrl: currentData?.download?.iosUrl || "",
      // 图片素材默认值
      appImageWebUrl: currentData?.material?.appImageWebUrl || "",
      appImageMobileUrl: currentData?.material?.appImageMobileUrl || "",
      progressImageWebUrl: currentData?.image?.progressImageWebUrl || "",
      progressImageMobileUrl: currentData?.image?.progressImageMobileUrl || "",
      conversationImageWebUrl:
        currentData?.image?.conversationImageWebUrl || "",
      conversationImageMobileUrl:
        currentData?.image?.conversationImageMobileUrl || "",
    },
    disabled: !canEdit,
  });

  const { formState, reset } = form;

  const switchLanguage = useCallback(
    (newLang: string) => {
      const newData = data[newLang];
      reset({
        download: newData?.qr?.download || "",
        androidUrl: newData?.download?.androidUrl || "",
        iosUrl: newData?.download?.iosUrl || "",
        // 图片素材数据
        appImageWebUrl: newData?.material?.appImageWebUrl || "",
        appImageMobileUrl: newData?.material?.appImageMobileUrl || "",
        progressImageWebUrl: newData?.image?.progressImageWebUrl || "",
        progressImageMobileUrl: newData?.image?.progressImageMobileUrl || "",
        conversationImageWebUrl: newData?.image?.conversationImageWebUrl || "",
        conversationImageMobileUrl:
          newData?.image?.conversationImageMobileUrl || "",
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

const [useApplication, ApplicationProvider] = createHookedContext(useHook);

export { ApplicationProvider, useApplication };

"use client";

import { useState, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";

import { MarkdownContent } from "@/features/document";
import {
  PrivacyPolicyPage,
  UserAgreementPage,
} from "@/features/website-content/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { type PolicyPageSchemaType } from "./schema";

interface HookProp {
  documents: MarkdownContent[];
  privacyPolicyData: Record<string, PrivacyPolicyPage>;
  userAgreementData: Record<string, UserAgreementPage>;
  wwwEndpoint: string;
}

const useHook = ({
  documents,
  privacyPolicyData,
  userAgreementData,
  wwwEndpoint,
}: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.owc.policy.edit],
  });

  const currentPrivacyPolicy = privacyPolicyData[language];
  const currentUserAgreement = userAgreementData[language];

  const form = useForm<PolicyPageSchemaType>({
    defaultValues: {
      privacyPolicyContentId: currentPrivacyPolicy?.markdownContent?.id || "",
      userAgreementContentId: currentUserAgreement?.markdownContent?.id || "",
    },
    disabled: !canEdit,
  });

  const { formState, reset } = form;

  const switchLanguage = useCallback(
    (newLang: string) => {
      const newPrivacyPolicy = privacyPolicyData[newLang];
      const newUserAgreement = userAgreementData[newLang];
      reset({
        privacyPolicyContentId: newPrivacyPolicy?.markdownContent?.id || "",
        userAgreementContentId: newUserAgreement?.markdownContent?.id || "",
      });
      setLanguage(newLang);
    },
    [privacyPolicyData, userAgreementData, reset],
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

  const documentOptions = useMemo(
    () =>
      documents.map((doc) => ({
        value: doc.id,
        label: doc.name,
      })),
    [documents],
  );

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
    documentOptions,
    wwwEndpoint,
    canEdit,
  };
};

const [usePolicy, PolicyProvider] = createHookedContext(useHook);

export { PolicyProvider, usePolicy };

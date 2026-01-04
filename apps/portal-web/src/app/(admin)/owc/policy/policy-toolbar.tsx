"use client";

import { LanguageSwitchDialog } from "@/app/(admin)/owc/components/language-switch-dialog";
import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";
import { useToast } from "@/hooks/use-toast";

import { upsertPrivacyPolicyAction, upsertUserAgreementAction } from "./action";
import { PolicyPageSchemaType } from "./schema";
import { usePolicy } from "./use-policy";

export function PolicyToolbar() {
  const {
    language,
    handleLanguageChange,
    form: { handleSubmit, reset },
    showLanguageChangeDialog,
    setShowLanguageChangeDialog,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch,
    handleSaveAndSwitch,
    wwwEndpoint,
    canEdit,
  } = usePolicy();
  const toast = useToast();

  const handleSave = async (
    values: PolicyPageSchemaType,
    afterSave?: () => void,
  ) => {
    try {
      const privacyResult = await upsertPrivacyPolicyAction(language, {
        markdownContentId: values.privacyPolicyContentId || undefined,
      });
      if (!privacyResult.success) {
        toast.error(privacyResult.message || "隐私政策保存失败");
        return privacyResult;
      }

      const agreementResult = await upsertUserAgreementAction(language, {
        markdownContentId: values.userAgreementContentId || undefined,
      });
      if (!agreementResult.success) {
        toast.error(agreementResult.message || "用户协议保存失败");
        return agreementResult;
      }

      toast.success("保存成功！");
      reset(values);
      afterSave?.();
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "保存失败";
      toast.error(message);
      return { success: false, message };
    }
  };
  const handlePublish = async (values: PolicyPageSchemaType) => {
    try {
      const privacyResult = await upsertPrivacyPolicyAction(language, {
        markdownContentId: values.privacyPolicyContentId || undefined,
        publish: true,
      });
      if (!privacyResult.success) {
        toast.error(privacyResult.message || "隐私政策发布失败");
        return privacyResult;
      }
      const agreementResult = await upsertUserAgreementAction(language, {
        markdownContentId: values.userAgreementContentId || undefined,
        publish: true,
      });
      if (!agreementResult.success) {
        toast.error(agreementResult.message || "用户协议发布失败");
        return agreementResult;
      }
      toast.success("「协议设置」发布成功！");
      reset(values);
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "发布失败";
      toast.error(message);
      return { success: false, message };
    }
  };
  const previewList = [
    {
      label: "隐私政策",
      url: `${wwwEndpoint}/${language}/privacy-policy?preview`,
    },
    {
      label: "用户协议",
      url: `${wwwEndpoint}/${language}/user-agreement?preview`,
    },
  ];

  const onSave = handleSubmit((values) => handleSave(values));
  const onSaveAndSwitch = handleSubmit((values) =>
    handleSave(values, handleSaveAndSwitch),
  );
  const onPublish = handleSubmit((values) => handlePublish(values));
  return (
    <>
      <OWCToolbar
        language={language}
        onLanguageChange={handleLanguageChange}
        onSave={onSave}
        onPublish={onPublish}
        previewList={previewList}
        canEdit={canEdit}
      />

      <LanguageSwitchDialog
        open={showLanguageChangeDialog}
        onOpenChange={setShowLanguageChangeDialog}
        onCancel={handleCancelSwitch}
        onDiscardChanges={handleDiscardChangesAndSwitch}
        onSaveAndSwitch={onSaveAndSwitch}
      />
    </>
  );
}

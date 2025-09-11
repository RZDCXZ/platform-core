"use client";

import { LanguageSwitchDialog } from "@/app/(admin)/owc/components/language-switch-dialog";
import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";
import { useToast } from "@/hooks/use-toast";

import { upsertApplicationAction } from "./action";
import { ApplicationPageSchemaType } from "./schema";
import { useApplication } from "./use-application";

export function ApplicationToolbar() {
  const {
    language,
    handleLanguageChange,
    form: { handleSubmit, reset },
    showLanguageChangeDialog,
    setShowLanguageChangeDialog,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch,
    handleSaveAndSwitch,
  } = useApplication();
  const toast = useToast();

  const handleSave = async (
    values: ApplicationPageSchemaType,
    afterSave?: () => void,
  ) => {
    const result = await upsertApplicationAction(language, {
      qr: {
        download: values.download || "",
        downloadUrl: values.downloadUrl || "",
      },
      download: {
        androidUrl: values.androidUrl || "",
        iosUrl: values.iosUrl || "",
      },
      material: {
        appImageWebUrl: values.appImageWebUrl || "",
        appImageMobileUrl: values.appImageMobileUrl || "",
      },
      image: {
        progressImageWebUrl: values.progressImageWebUrl || "",
        progressImageMobileUrl: values.progressImageMobileUrl || "",
        conversationImageWebUrl: values.conversationImageWebUrl || "",
        conversationImageMobileUrl: values.conversationImageMobileUrl || "",
      },
    });
    if (result.success) {
      toast.success("保存成功！");
      reset(values);
      afterSave?.();
    } else {
      toast.error(result.message || "保存失败");
    }
    return result;
  };

  const onSave = handleSubmit((values) => handleSave(values));
  const onSaveAndSwitch = handleSubmit((values) =>
    handleSave(values, handleSaveAndSwitch),
  );

  return (
    <>
      <OWCToolbar
        language={language}
        onLanguageChange={handleLanguageChange}
        onSave={onSave}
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

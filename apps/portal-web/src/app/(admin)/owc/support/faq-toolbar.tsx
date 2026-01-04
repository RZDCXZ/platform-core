"use client";

import { LanguageSwitchDialog } from "@/app/(admin)/owc/components/language-switch-dialog";
import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";
import { useToast } from "@/hooks/use-toast";

import { upsertSupportAction } from "./action";
import { useSupport } from "./use-support";

export function FaqToolbar() {
  const {
    language,
    sections,
    handleLanguageChange,
    form: { reset },
    showLanguageChangeDialog,
    setShowLanguageChangeDialog,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch,
    handleSaveAndSwitch,
    markSaved,
    wwwEndpoint,
    canEdit,
  } = useSupport();
  const toast = useToast();

  const handleSave = async () => {
    const result = await upsertSupportAction(language, {
      content: sections,
    });
    if (result.success) {
      toast.success("「支持中心」保存成功！");
      reset();
      markSaved();
    } else {
      toast.error(result.message || "保存失败");
    }
  };

  const handlePublish = async () => {
    const result = await upsertSupportAction(language, {
      content: sections,
      publish: true,
    });
    if (result.success) {
      toast.success("「支持中心」发布成功！");
      reset();
      markSaved();
    } else {
      toast.error(result.message || "发布失败");
    }
  };

  const onSave = () => handleSave();
  const onSaveAndSwitch = async () => {
    await handleSave();
    handleSaveAndSwitch();
  };

  return (
    <>
      <OWCToolbar
        language={language}
        onLanguageChange={handleLanguageChange}
        onSave={onSave}
        onPublish={handlePublish}
        previewUrl={`${wwwEndpoint}/${language}/support?preview`}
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

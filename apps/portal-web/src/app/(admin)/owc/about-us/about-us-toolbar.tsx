"use client";

import { LanguageSwitchDialog } from "@/app/(admin)/owc/components/language-switch-dialog";
import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";
import { useToast } from "@/hooks/use-toast";

import { upsertAboutUsPageAction } from "./action";
import { AboutUsPageSchemaType } from "./schema";
import { useAboutUs } from "./use-about-us";
export function AboutUsToolbar() {
  const {
    language,
    handleLanguageChange,
    form: { handleSubmit, reset },
    showLanguageChangeDialog,
    setShowLanguageChangeDialog,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch,
    handleSaveAndSwitch,
    previewEndpoint,
    canEdit,
  } = useAboutUs();
  const toast = useToast();

  const previewUrl = `${previewEndpoint}/${language}/about-us?preview`;

  const handleSave = async (
    values: AboutUsPageSchemaType,
    afterSave?: () => void,
  ) => {
    const result = await upsertAboutUsPageAction(language, {
      image: {
        webUrl: values.webUrl || "",
        mobileUrl: values.mobileUrl || "",
      },
    });
    if (result.success) {
      toast.success("「关于我们」保存成功！");
      reset(values);
      afterSave?.();
    } else {
      toast.error(result.message || "保存失败");
    }
    return result;
  };

  const handlePublish = async (values: AboutUsPageSchemaType) => {
    const result = await upsertAboutUsPageAction(language, {
      image: {
        webUrl: values.webUrl || "",
        mobileUrl: values.mobileUrl || "",
      },
      publish: true,
    });
    if (result.success) {
      toast.success("「关于我们」发布成功！");
      reset(values);
    } else {
      toast.error(result.message || "发布失败");
    }
    return result;
  };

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
        previewUrl={previewUrl}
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

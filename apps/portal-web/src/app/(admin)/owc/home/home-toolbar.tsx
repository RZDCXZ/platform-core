"use client";

import { LanguageSwitchDialog } from "@/app/(admin)/owc/components/language-switch-dialog";
import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";
import { useToast } from "@/hooks/use-toast";

import { upsertHomePageAction } from "./action";
import { HomePageSchemaType } from "./schema";
import { useHome } from "./use-home";

export function HomeToolbar() {
  const toast = useToast();
  const {
    language,
    handleLanguageChange,
    form: { handleSubmit, reset },
    showLanguageChangeDialog,
    setShowLanguageChangeDialog,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch,
    handleSaveAndSwitch,
    selectedContent,
    previewEndpoint,
    canEdit,
  } = useHome();
  const previewUrl = `${previewEndpoint}/${language}?preview`;
  const handleSave = async (
    values: HomePageSchemaType,
    afterSave?: () => void,
  ) => {
    const result = await upsertHomePageAction(language, {
      ...(values.feature ? { feature: values.feature } : {}),
      ...(values.hero ? { hero: values.hero } : {}),
      ...(values.comments ? { comments: values.comments } : {}),
    });
    if (result.success) {
      const currentPageName = selectedContent.title;
      toast.success(`「首页-${currentPageName}」保存成功！`);
      reset(values);
      afterSave?.();
    } else {
      toast.error(result.message || "保存失败");
    }
    return result;
  };

  const handlePublish = async (values: HomePageSchemaType) => {
    const result = await upsertHomePageAction(language, {
      ...(values.feature ? { feature: values.feature } : {}),
      ...(values.hero ? { hero: values.hero } : {}),
      ...(values.comments ? { comments: values.comments } : {}),
      publish: true,
    });
    if (result.success) {
      toast.success("「首页」发布成功！");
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

"use client";

import { LanguageSwitchDialog } from "@/app/(admin)/owc/components/language-switch-dialog";
import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";
import { useToast } from "@/hooks/use-toast";

import { upsertCocomatePageAction } from "./action";
import { CocomatePageSchemaType } from "./schema";
import { useCocomate } from "./use-cocomate";

export function CocomateToolbar() {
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
  } = useCocomate();
  const toast = useToast();

  const handleSave = async (
    values: CocomatePageSchemaType,
    afterSave?: () => void,
  ) => {
    const result = await upsertCocomatePageAction(language, {
      hero: { videoUrl: values.videoUrl || "" },
    });
    if (result.success) {
      toast.success("「Cocomate产品详情」保存成功！");
      reset(values); // 重置脏数据状态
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

  const handlePublish = async (values: CocomatePageSchemaType) => {
    const result = await upsertCocomatePageAction(language, {
      hero: { videoUrl: values.videoUrl || "" },
      publish: true,
    });
    if (result.success) {
      toast.success("「Cocomate产品详情」发布成功！");
      reset(values);
    } else {
      toast.error(result.message || "发布失败");
    }
    return result;
  };
  const onPublish = handleSubmit((values) => handlePublish(values));

  return (
    <>
      <OWCToolbar
        language={language}
        onLanguageChange={handleLanguageChange}
        onSave={onSave}
        onPublish={onPublish}
        previewUrl={`${wwwEndpoint}/${language}/product/cocomate?preview`}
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

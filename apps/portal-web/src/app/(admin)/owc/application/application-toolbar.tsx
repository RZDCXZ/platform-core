"use client";

import { LanguageSwitchDialog } from "@/app/(admin)/owc/components/language-switch-dialog";
import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";
import type { UpsertApplicationPageDto } from "@/features/website-content/application/dto";
import { useToast } from "@/hooks/use-toast";

import { upsertApplicationAction } from "./action";
import { ApplicationPageSchemaType } from "./schema";
import { useApplication } from "./use-application";

function buildUpsertDto(
  values: ApplicationPageSchemaType,
): UpsertApplicationPageDto {
  const dto: UpsertApplicationPageDto = {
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
  };
  return dto;
}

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
    previewEndpoint,
    canEdit,
  } = useApplication();
  const toast = useToast();
  const previewUrl = `${previewEndpoint}/${language}/application?preview`;

  const handleSave = async (
    values: ApplicationPageSchemaType,
    afterSave?: () => void,
  ) => {
    const result = await upsertApplicationAction(
      language,
      buildUpsertDto(values),
    );
    if (result.success) {
      toast.success("保存成功！");
      reset(values);
      afterSave?.();
    } else {
      toast.error(result.message || "保存失败");
    }
    return result;
  };
  const handlePublish = async (values: ApplicationPageSchemaType) => {
    const result = await upsertApplicationAction(language, {
      ...buildUpsertDto(values),
      publish: true,
    });
    if (result.success) {
      toast.success("「应用下载」发布成功！");
      reset(values);
    } else {
      toast.error(result.message || "发布失败");
    }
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

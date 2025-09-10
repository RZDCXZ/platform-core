"use client";

import { LanguageSwitchDialog } from "@/app/(admin)/owc/components/language-switch-dialog";
import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";
import { useToast } from "@/hooks/use-toast";

import { upsertShopAction } from "./action";
import { ShopSchemaType } from "./schema";
import { useShop } from "./use-shop";

export function ShopToolbar() {
  const {
    language,
    handleLanguageChange,
    form: { handleSubmit, reset },
    showLanguageChangeDialog,
    setShowLanguageChangeDialog,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch,
    handleSaveAndSwitch,
  } = useShop();
  const toast = useToast();

  const handleSave = async (values: ShopSchemaType, afterSave?: () => void) => {
    const result = await upsertShopAction(language, {
      tmallUrl: values.tmallUrl || "",
      tmallQr: values.tmallQr || "",
      tikTokCommand: values.tikTokCommand || "",
      tikTokQr: values.tikTokQr || "",
      officialUrl: values.officialUrl || "",
      officialQr: values.officialQr || "",
    });
    if (result.success) {
      toast.success("「Shop 链接」保存成功！");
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

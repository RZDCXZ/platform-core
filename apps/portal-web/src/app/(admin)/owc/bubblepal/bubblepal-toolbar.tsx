"use client";

import { OWCToolbar } from "@/app/(admin)/owc/components/owc-toolbar";
import { useToast } from "@/hooks/use-toast";

import { upsertProductDetailPageAction } from "./action";
import { useBubblePal } from "./use-bubblepal";

export function BubblePalToolbar() {
  const {
    language,
    handleLanguageChange,
    form: { handleSubmit },
  } = useBubblePal();
  const toast = useToast();

  const onSave = handleSubmit(async (values) => {
    const result = await upsertProductDetailPageAction({
      hero: { videoUrl: values.videoUrl || "" },
    });
    if (result.success) {
      toast.success("「BubblePal产品详情」保存成功！");
    } else {
      toast.error(result.message || "保存失败");
    }
  });

  return (
    <OWCToolbar
      language={language}
      onLanguageChange={handleLanguageChange}
      onSave={onSave}
    />
  );
}

"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { NakedCard } from "@/components/card-container";
import { FormUpload } from "@/components/forms/upload/form-upload";
import { Separator } from "@/components/ui/separator";

import { useAboutUs } from "./use-about-us";

export function AboutUsImages() {
  const {
    form: { control },
  } = useAboutUs();

  return (
    <div className="space-y-3">
      <NakedCard className="space-y-6">
        <div className="text-foreground h-13 mb-0 ml-5 flex w-full items-center text-sm font-medium">
          网页端
        </div>
        <Separator className="h-[0.5px]! bg-card-foreground/5" />
        <FormUpload
          name="webUrl"
          className="mx-5 mb-5"
          labelClassName="ml-5"
          control={control}
          label="图片素材（建议尺寸 1620*600）"
          accept="image/*"
          mode="media"
          dir={uploadPaths.officialWebsite.aboutUs.imageWeb}
          listType="media"
          maxFiles={1}
          uploadInputClassName="w-[216px] h-[80px] rounded"
          uploadItemPreviewClassName="w-[216px] h-[80px] rounded"
          uploadItemClassName="w-[216px] h-[80px] rounded"
          fileThumbnailClassName="w-[216px] h-[80px] rounded"
          overlayClassName="w-[216px] h-[80px] rounded"
        />
      </NakedCard>
      <NakedCard className="space-y-6">
        <div className="text-foreground h-13 mb-0 ml-5 flex w-full items-center text-sm font-medium">
          移动端
        </div>
        <Separator className="h-[0.5px]! bg-card-foreground/5" />
        <FormUpload
          name="mobileUrl"
          className="mx-5 mb-5"
          labelClassName="ml-5"
          control={control}
          label="图片素材（建议尺寸 384*400）"
          accept="image/*"
          mode="media"
          dir={uploadPaths.officialWebsite.aboutUs.imageMobile}
          listType="media"
          maxFiles={1}
          uploadInputClassName="w-[80px] h-[83px] rounded"
          uploadItemPreviewClassName="w-[80px] h-[83px] rounded"
          uploadItemClassName="w-[80px] h-[83px] rounded"
          fileThumbnailClassName="w-[80px] h-[83px] rounded"
          overlayClassName="w-[80px] h-[83px] rounded"
        />
      </NakedCard>
    </div>
  );
}

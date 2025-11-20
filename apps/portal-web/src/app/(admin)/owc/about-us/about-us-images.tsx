"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { NakedCard } from "@/components/card-container";
import { FormUploader } from "@/components/forms/upload/form-uploader";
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
        <FormUploader
          name="webUrl"
          className="mx-5 mb-5"
          labelClassName="ml-5"
          control={control}
          label="图片素材（建议尺寸 1620*600）"
          accept="image/*"
          maxFiles={1}
          upload={{ uploadDir: uploadPaths.officialWebsite.aboutUs.imageWeb }}
          layout={{
            selectorConfigs: {
              media: {
                width: "216px",
                height: "80px",
              },
            },
            listConfigs: {
              fileItemMedia: {
                width: "216px",
                height: "80px",
              },
            },
          }}
        />
      </NakedCard>
      <NakedCard className="space-y-6">
        <div className="text-foreground h-13 mb-0 ml-5 flex w-full items-center text-sm font-medium">
          移动端
        </div>
        <Separator className="h-[0.5px]! bg-card-foreground/5" />
        <FormUploader
          name="mobileUrl"
          className="mx-5 mb-5"
          labelClassName="ml-5"
          control={control}
          label="图片素材（建议尺寸 384*400）"
          accept="image/*"
          maxFiles={1}
          upload={{
            uploadDir: uploadPaths.officialWebsite.aboutUs.imageMobile,
          }}
          layout={{
            selectorConfigs: {
              media: {
                width: "80px",
                height: "83px",
              },
            },
            listConfigs: {
              fileItemMedia: {
                width: "80px",
                height: "83px",
              },
            },
          }}
        />
      </NakedCard>
    </div>
  );
}

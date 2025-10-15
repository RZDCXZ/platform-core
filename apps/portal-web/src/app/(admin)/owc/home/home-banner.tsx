import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import React from "react";
import { ControllerProps } from "react-hook-form";

import { FormUpload } from "@/components/forms/upload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { HomePageSchemaType } from "./schema";
import { useHome } from "./use-home";

interface UploadConfig {
  label: string; // 卡片标题
  index: number; // banner数组索引
}

const Banner: React.FC<{
  config: UploadConfig;
  control: ControllerProps<HomePageSchemaType>["control"];
}> = ({ config, control }) => {
  return (
    <Card className="w-full rounded py-0">
      <CardHeader className="h-13 flex items-center border-b py-4">
        <CardTitle className="text-sm font-medium">{config.label}</CardTitle>
      </CardHeader>

      <CardContent className="pb-5">
        <p className="text-sm font-normal leading-tight">
          网页端Banner视频（建议尺寸 2560*1353）
        </p>
        <FormUpload
          className="pb-3 pt-2"
          name={`hero.${config.index}.bgVideoWebUrl`}
          control={control}
          accept="video/*"
          mode="media"
          dir={uploadPaths.officialWebsite.home.hero.bgVideoWeb}
          listType="media"
          maxFiles={1}
          uploadInputClassName="w-38 h-20 rounded"
          uploadItemPreviewClassName="w-38 h-20 rounded"
          uploadItemClassName="w-38 h-20 rounded"
          fileThumbnailClassName="w-38 h-20 rounded"
          overlayClassName="w-38 h-20 rounded"
        />
        <p className="text-sm font-normal leading-tight">
          移动端Banner图片（建议尺寸 430*818）
        </p>
        <FormUpload
          className="pb-3 pt-2"
          name={`hero.${config.index}.bgImgMobileUrl`}
          control={control}
          accept="image/*"
          mode="media"
          dir={uploadPaths.officialWebsite.home.hero.bgImgMobile}
          listType="media"
          maxFiles={1}
          uploadInputClassName="h-38 w-20 rounded"
          uploadItemPreviewClassName="h-38 w-20 rounded"
          uploadItemClassName="h-38 w-20 rounded"
          fileThumbnailClassName="h-38 w-20 rounded"
          overlayClassName="h-38 w-20 rounded"
        />
        <p className="text-sm font-normal leading-tight">播放视频</p>
        <FormUpload
          className="pb-3 pt-2"
          name={`hero.${config.index}.videoUrl`}
          control={control}
          accept="video/*"
          mode="media"
          dir={uploadPaths.officialWebsite.home.hero.videoUrl}
          listType="media"
          maxFiles={1}
          uploadInputClassName="w-38 h-20 rounded"
          uploadItemPreviewClassName="w-38 h-20 rounded"
          uploadItemClassName="w-38 h-20 rounded"
          fileThumbnailClassName="w-38 h-20 rounded"
          overlayClassName="w-38 h-20 rounded"
        />
      </CardContent>
    </Card>
  );
};

export default function HomeBanner() {
  const {
    form: { control },
  } = useHome();

  return (
    <div className="flex flex-col gap-3">
      <Banner
        control={control}
        config={{
          label: "banner1：cocomate",
          index: 0,
        }}
      />
      <Banner
        control={control}
        config={{
          label: "banner2：bubblepal",
          index: 1,
        }}
      />
    </div>
  );
}

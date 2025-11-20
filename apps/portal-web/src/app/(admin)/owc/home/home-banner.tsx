import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import React from "react";
import { ControllerProps } from "react-hook-form";

import { FormUploader } from "@/components/forms/upload/form-uploader";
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
        <FormUploader
          className="pb-3 pt-2"
          name={`hero.${config.index}.bgVideoWebUrl`}
          control={control}
          accept="video/*"
          maxFiles={1}
          upload={{
            uploadDir: uploadPaths.officialWebsite.home.hero.bgVideoWeb,
          }}
          layout={{
            selectorConfigs: {
              media: {
                width: "152px",
                height: "80px",
              },
            },
            listConfigs: {
              fileItemMedia: {
                width: "152px",
                height: "80px",
              },
            },
          }}
        />
        <p className="text-sm font-normal leading-tight">
          移动端Banner图片（建议尺寸 430*818）
        </p>
        <FormUploader
          className="pb-3 pt-2"
          name={`hero.${config.index}.bgImgMobileUrl`}
          control={control}
          accept="image/*"
          maxFiles={1}
          upload={{
            uploadDir: uploadPaths.officialWebsite.home.hero.bgImgMobile,
          }}
          layout={{
            selectorConfigs: {
              media: {
                width: "80px",
                height: "152px",
              },
            },
            listConfigs: {
              fileItemMedia: {
                width: "80px",
                height: "152px",
              },
            },
          }}
        />
        <p className="text-sm font-normal leading-tight">播放视频</p>
        <FormUploader
          className="pb-3 pt-2"
          name={`hero.${config.index}.videoUrl`}
          control={control}
          accept="video/*"
          maxFiles={1}
          upload={{
            uploadDir: uploadPaths.officialWebsite.home.hero.videoUrl,
          }}
          layout={{
            selectorConfigs: {
              media: {
                width: "152px",
                height: "80px",
              },
            },
            listConfigs: {
              fileItemMedia: {
                width: "152px",
                height: "80px",
              },
            },
          }}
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

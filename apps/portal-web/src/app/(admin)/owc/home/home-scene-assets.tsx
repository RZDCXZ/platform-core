import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import clsx from "clsx";
import React from "react";
import { ControllerProps } from "react-hook-form";

import { FormUploader } from "@/components/forms/upload/form-uploader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { HomePageSchemaType } from "./schema";
import { useHome } from "./use-home";

interface UploadConfig {
  label: string; // 卡片标题
  hint: string; // 提示文字
  namePrefix: "feature.imageMobileUrls" | "feature.imageWebUrls"; // form 字段前缀
  dir: string; // 上传路径
  count: number; // 上传数量
  sizes: string[]; // 每个上传框的尺寸 class
  aligns?: string[]; // 每个上传框的对齐方式
}

const ImageUploadGroup: React.FC<{
  config: UploadConfig;
  control: ControllerProps<HomePageSchemaType>["control"];
}> = ({ config, control }) => {
  return (
    <Card className="w-full rounded py-0">
      <CardHeader className="h-13 flex items-center border-b py-4">
        <CardTitle className="text-sm font-medium">{config.label}</CardTitle>
      </CardHeader>

      <CardContent className="pb-5">
        <p className="text-sm font-normal">{config.hint}</p>

        <div className="mt-2 flex flex-wrap gap-2">
          {Array.from({ length: config.count }).map((_, i) => {
            const size = config.sizes[i];
            const align = config.aligns?.[i] ?? "";

            return (
              <div
                key={`${config.namePrefix}-${i}`}
                className={clsx(align, "overflow-hidden")}
              >
                <FormUploader
                  name={`${config.namePrefix}.${i}`}
                  control={control}
                  accept="image/*"
                  maxFiles={1}
                  upload={{
                    uploadDir: config.dir,
                  }}
                  layout={{
                    selectorConfigs: {
                      media: {
                        className: clsx(size),
                      },
                    },
                    listConfigs: {
                      fileItemMedia: {
                        className: clsx(size),
                      },
                    },
                  }}
                />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default function HomeSceneAssets() {
  const {
    form: { control },
  } = useHome();

  return (
    <div className="flex flex-col gap-3">
      <ImageUploadGroup
        control={control}
        config={{
          label: "网页端",
          hint: "网页端图片（建议尺寸分别为 388*388、388*650、388*650、388*388）",
          namePrefix: "feature.imageWebUrls",
          dir: uploadPaths.officialWebsite.home.feature.imageWeb,
          count: 4,
          sizes: ["h-20 w-20", "h-33.5 w-20", "h-33.5 w-20", "h-20 w-20"],
          aligns: ["self-end", "self-end", "self-end", "self-start"],
        }}
      />

      <ImageUploadGroup
        control={control}
        config={{
          label: "移动端",
          hint: "移动端图片（建议尺寸均为 340*400）",
          namePrefix: "feature.imageMobileUrls",
          dir: uploadPaths.officialWebsite.home.feature.imageMobile,
          count: 4,
          sizes: Array(4).fill("h-23.5 w-20"),
        }}
      />
    </div>
  );
}

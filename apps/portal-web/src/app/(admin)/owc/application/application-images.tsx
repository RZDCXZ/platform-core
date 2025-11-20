"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Info } from "lucide-react";
import Image from "next/image";

import { NakedCard } from "@/components/card-container";
import { FormUploader } from "@/components/forms/upload/form-uploader";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useApplication } from "./use-application";

export function ApplicationImages() {
  const {
    form: { control },
  } = useApplication();

  return (
    <div className="space-y-3">
      <NakedCard className="space-y-6">
        <div className="text-foreground h-13 mb-0 ml-5 flex w-full items-center text-sm font-medium">
          网页端
        </div>
        <Separator className="h-[0.5px]! bg-card-foreground/5" />
        <div className="mx-5 mb-5 grid gap-3">
          <div className="text-foreground/60 mb-[-4px] flex items-center gap-3 text-sm font-normal">
            <span>APP图片素材（建议尺寸 1668*900）</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="text-foreground h-5 w-4 leading-5" />
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs">
                <Image
                  src="/app_web.png"
                  alt="APP图片素材示例"
                  width={300}
                  height={200}
                  className="my-1 h-auto w-full rounded"
                />
              </TooltipContent>
            </Tooltip>
          </div>
          <FormUploader
            name="appImageWebUrl"
            control={control}
            accept="image/*"
            maxFiles={1}
            upload={{
              uploadDir: uploadPaths.officialWebsite.application.appImageWeb,
            }}
            layout={{
              selectorConfigs: {
                media: {
                  width: "148px",
                  height: "80px",
                },
              },
              listConfigs: {
                fileItemMedia: {
                  width: "148px",
                  height: "80px",
                },
              },
            }}
          />
          <div className="text-foreground/60 mb-[-4px] text-sm font-normal">
            文字配图（建议尺寸均为 630*450）
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-foreground w-[112px] text-center text-sm">
                动态数据报告
              </span>
              <FormUploader
                name="progressImageWebUrl"
                control={control}
                accept="image/*"
                maxFiles={1}
                upload={{
                  uploadDir:
                    uploadPaths.officialWebsite.application.progressImageWeb,
                }}
                layout={{
                  selectorConfigs: {
                    media: {
                      width: "112px",
                      height: "80px",
                    },
                  },
                  listConfigs: {
                    fileItemMedia: {
                      width: "112px",
                      height: "80px",
                    },
                  },
                }}
              />
            </div>
            <div className="flex items-center gap-4">
              <FormUploader
                name="conversationImageWebUrl"
                control={control}
                accept="image/*"
                maxFiles={1}
                upload={{
                  uploadDir:
                    uploadPaths.officialWebsite.application
                      .conversationImageWeb,
                }}
                layout={{
                  selectorConfigs: {
                    media: {
                      width: "112px",
                      height: "80px",
                    },
                  },
                  listConfigs: {
                    fileItemMedia: {
                      width: "112px",
                      height: "80px",
                    },
                  },
                }}
              />
              <span className="text-foreground w-[112px] text-center text-sm">
                实时情绪捕捉
              </span>
            </div>
          </div>
        </div>
      </NakedCard>
      <NakedCard className="space-y-6">
        <div className="text-foreground h-13 mb-0 ml-5 flex w-full items-center text-sm font-medium">
          移动端
        </div>
        <Separator className="h-[0.5px]! bg-card-foreground/5" />
        <div className="mx-5 mb-5 grid gap-3">
          <div className="text-foreground/60 mb-[-4px] flex items-center gap-3 text-sm font-normal">
            <span>APP图片素材（建议尺寸 304*464）</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="text-foreground h-5 w-4 leading-5" />
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs">
                <Image
                  src="/app_mobile.png"
                  alt="移动端APP图片素材示例"
                  width={300}
                  height={200}
                  className="my-1 h-auto w-full rounded"
                />
              </TooltipContent>
            </Tooltip>
          </div>
          <FormUploader
            name="appImageMobileUrl"
            control={control}
            accept="image/*"
            maxFiles={1}
            upload={{
              uploadDir: uploadPaths.officialWebsite.application.appImageMobile,
            }}
            layout={{
              selectorConfigs: {
                media: {
                  width: "80px",
                  height: "112px",
                },
              },
              listConfigs: {
                fileItemMedia: {
                  width: "80px",
                  height: "112px",
                },
              },
            }}
          />
          <div className="text-foreground/60 mb-[-4px] flex items-center gap-3 text-sm font-normal">
            <span>动态数据报告配图（建议尺寸 384*360）</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="text-foreground h-5 w-4 leading-5" />
              </TooltipTrigger>
              <TooltipContent>
                <Image
                  src="/progress_mobile.png"
                  alt="移动端动态数据报告配图"
                  width={300}
                  height={200}
                  className="my-1 h-auto w-full rounded"
                />
              </TooltipContent>
            </Tooltip>
          </div>
          <FormUploader
            name="progressImageMobileUrl"
            control={control}
            accept="image/*"
            maxFiles={1}
            upload={{
              uploadDir:
                uploadPaths.officialWebsite.application.progressImageMobile,
            }}
            layout={{
              selector: "media",
              listType: "media-list",
              selectorConfigs: {
                media: {
                  width: "85px",
                  height: "80px",
                },
              },
              listConfigs: {
                fileItemMedia: {
                  width: "85px",
                  height: "80px",
                },
              },
            }}
          />
          <div className="text-foreground/60 mb-[-4px] flex items-center gap-3 text-sm font-normal">
            <span>实时情绪捕捉配图（建议尺寸 384*360）</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="text-foreground h-5 w-4 leading-5" />
              </TooltipTrigger>
              <TooltipContent>
                <Image
                  src="/conversation_mobile.png"
                  alt="移动端实时情绪捕捉配图"
                  width={300}
                  height={200}
                  className="my-1 h-auto w-full rounded"
                />
              </TooltipContent>
            </Tooltip>
          </div>
          <FormUploader
            name="conversationImageMobileUrl"
            control={control}
            accept="image/*"
            maxFiles={1}
            upload={{
              uploadDir:
                uploadPaths.officialWebsite.application.conversationImageMobile,
            }}
            layout={{
              selectorConfigs: {
                media: {
                  width: "85px",
                  height: "80px",
                },
              },
              listConfigs: {
                fileItemMedia: {
                  width: "85px",
                  height: "80px",
                },
              },
            }}
          />
        </div>
      </NakedCard>
    </div>
  );
}

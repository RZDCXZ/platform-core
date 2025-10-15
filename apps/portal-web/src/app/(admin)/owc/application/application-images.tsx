"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Info } from "lucide-react";
import Image from "next/image";

import { NakedCard } from "@/components/card-container";
import { FormUpload } from "@/components/forms/upload/form-upload";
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
          <FormUpload
            name="appImageWebUrl"
            control={control}
            accept="image/*"
            mode="media"
            dir={uploadPaths.officialWebsite.application.appImageWeb}
            listType="media"
            maxFiles={1}
            uploadInputClassName="w-[148px] h-[80px] rounded"
            uploadItemPreviewClassName="w-[148px] h-[80px] rounded"
            uploadItemClassName="w-[148px] h-[80px] rounded"
            fileThumbnailClassName="w-[148px] h-[80px] rounded"
            overlayClassName="w-[148px] h-[80px] rounded"
          />
          <div className="text-foreground/60 mb-[-4px] text-sm font-normal">
            文字配图（建议尺寸均为 630*450）
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-foreground w-[112px] text-center text-sm">
                动态数据报告
              </span>
              <FormUpload
                name="progressImageWebUrl"
                control={control}
                accept="image/*"
                mode="media"
                dir={uploadPaths.officialWebsite.application.progressImageWeb}
                listType="media"
                maxFiles={1}
                uploadInputClassName="w-[112px] h-[80px] rounded"
                uploadItemPreviewClassName="w-[112px] h-[80px] rounded"
                uploadItemClassName="w-[112px] h-[80px] rounded"
                fileThumbnailClassName="w-[112px] h-[80px] rounded"
                overlayClassName="w-[112px] h-[80px] rounded"
              />
            </div>
            <div className="flex items-center gap-4">
              <FormUpload
                name="conversationImageWebUrl"
                control={control}
                accept="image/*"
                mode="media"
                dir={
                  uploadPaths.officialWebsite.application.conversationImageWeb
                }
                listType="media"
                maxFiles={1}
                uploadInputClassName="w-[112px] h-[80px] rounded"
                uploadItemPreviewClassName="w-[112px] h-[80px] rounded"
                uploadItemClassName="w-[112px] h-[80px] rounded"
                fileThumbnailClassName="w-[112px] h-[80px] rounded"
                overlayClassName="w-[112px] h-[80px] rounded"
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
          <FormUpload
            name="appImageMobileUrl"
            control={control}
            accept="image/*"
            mode="media"
            dir={uploadPaths.officialWebsite.application.appImageMobile}
            listType="media"
            maxFiles={1}
            uploadInputClassName="w-[80px] h-[112px] rounded"
            uploadItemPreviewClassName="w-[80px] h-[112px] rounded"
            uploadItemClassName="w-[80px] h-[112px] rounded"
            fileThumbnailClassName="w-[80px] h-[112px] rounded"
            overlayClassName="w-[80px] h-[112px] rounded"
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
          <FormUpload
            name="progressImageMobileUrl"
            control={control}
            accept="image/*"
            mode="media"
            dir={uploadPaths.officialWebsite.application.progressImageMobile}
            listType="media"
            maxFiles={1}
            uploadInputClassName="w-[85px] h-[80px] rounded"
            uploadItemPreviewClassName="w-[85px] h-[80px] rounded"
            uploadItemClassName="w-[85px] h-[80px] rounded"
            fileThumbnailClassName="w-[85px] h-[80px] rounded"
            overlayClassName="w-[85px] h-[80px] rounded"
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
          <FormUpload
            name="conversationImageMobileUrl"
            control={control}
            accept="image/*"
            mode="media"
            dir={
              uploadPaths.officialWebsite.application.conversationImageMobile
            }
            listType="media"
            maxFiles={1}
            uploadInputClassName="w-[85px] h-[80px] rounded"
            uploadItemPreviewClassName="w-[85px] h-[80px] rounded"
            uploadItemClassName="w-[85px] h-[80px] rounded"
            fileThumbnailClassName="w-[85px] h-[80px] rounded"
            overlayClassName="w-[85px] h-[80px] rounded"
          />
        </div>
      </NakedCard>
    </div>
  );
}

"use client";

import { Link as LinkIcon } from "lucide-react";

import { DirectFilePreview } from "@/components/file-preview";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useResourcePicker } from "./use-resource-picker";

export function ResourcePickerPreview() {
  const { selectResource, handleCopyResourceLink } = useResourcePicker();
  return (
    <div className="w-full">
      <span className="flex items-center justify-start gap-2 px-2 py-1.5 text-sm font-semibold">
        预览
        {selectResource?.url ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <LinkIcon
                size={16}
                className="text-primary cursor-pointer"
                onClick={() => {
                  handleCopyResourceLink(selectResource.url!);
                }}
              />
            </TooltipTrigger>
            <TooltipContent>
              <p>复制链接</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          <LinkIcon size={16} className="text-accent-foreground" />
        )}
      </span>
      <div className="flex h-[232px] w-full items-center justify-center">
        {!selectResource?.url ? (
          <div className="bg-accent flex size-[232px] items-center justify-center text-sm text-black/35">
            请在右侧选择资源后预览
          </div>
        ) : (
          <div className="relative size-full">
            <DirectFilePreview
              file={selectResource.url}
              objectFit="contain"
              audioClassName="pt-4"
              mediaOptions={{
                ratio: "16:9",
                controls: [
                  "play",
                  "progress",
                  "current-time",
                  "volume",
                  "mute",
                ],
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

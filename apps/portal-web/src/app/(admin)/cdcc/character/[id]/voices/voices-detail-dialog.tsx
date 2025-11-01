"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { Copy } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { BaseDialog } from "@/components/dialog";
import { FilePreview } from "@/components/file-preview";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { VoiceWithAccessPolicy } from "@/features/voice";
import { useToast } from "@/hooks/use-toast";

interface VoiceDetailDialogProps {
  voice: VoiceWithAccessPolicy | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function VoiceDetailDialog({
  voice,
  open,
  onOpenChange,
}: VoiceDetailDialogProps) {
  const toaster = useToast();
  if (!voice) return null;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="查看声音详细信息"
    >
      <Description>
        <DescriptionContent className="gap-7">
          <DescriptionItem label="声音名称">
            <div className="break-all text-sm">{voice.name || "--"}</div>
          </DescriptionItem>
          <DescriptionItem label="声音ID">
            <div className="flex items-center gap-2">
              <div className="break-all text-sm">{voice.id}</div>
              <Tooltip>
                <TooltipTrigger asChild className="flex items-center">
                  <Copy
                    className="text-primary size-4 cursor-pointer"
                    onClick={() => {
                      copyToClipboard(voice.id);
                      toaster.success("ID已复制到剪贴板");
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent>复制</TooltipContent>
              </Tooltip>
            </div>
          </DescriptionItem>
          <DescriptionItem label="演示音频">
            {voice.showcaseAudio && (
              <FilePreview file={voice.showcaseAudio} className="rounded" />
            )}
          </DescriptionItem>
          <DescriptionItem label="声音作者">
            {voice.voicer || "--"}
          </DescriptionItem>
          <DescriptionItem label="声音模型">
            {voice.ttsModel?.name || "--"}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </BaseDialog>
  );
}

export { VoiceDetailDialog };

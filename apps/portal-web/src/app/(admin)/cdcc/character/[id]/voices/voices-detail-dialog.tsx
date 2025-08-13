"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import { Copy } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FilePreview } from "@/components/file-preview";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-foreground/80 flex max-h-[600px] w-[460px] !max-w-none flex-col gap-0 p-0 ">
        <DialogHeader className="h-13 border-border/40 flex justify-center border-b px-5 py-4">
          <DialogTitle className="truncate text-sm">
            查看声音详细信息
          </DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="flex h-full flex-1 gap-6">
            <Description>
              <DescriptionContent className="gap-7">
                <DescriptionItem label="声音名称">
                  <div className="break-all text-sm">
                    {voice.name || "--"}
                  </div>
                </DescriptionItem>
                <DescriptionItem label="声音ID">
                  <div className="flex items-center gap-2">
                    <div className="break-all text-sm">{voice.id}</div>
                    <Tooltip>
                      <TooltipTrigger asChild className="flex items-center">
                        <Copy className="size-4 cursor-pointer text-primary" onClick={() => {
                          copyToClipboard(voice.id);
                          toaster.success("ID已复制到剪贴板");
                        }} />
                      </TooltipTrigger>
                      <TooltipContent>复制</TooltipContent>
                    </Tooltip>
                  </div>
                </DescriptionItem>
                <DescriptionItem label="演示音频">
                  {voice.showcaseAudio && <FilePreview
                    file={voice.showcaseAudio}
                    className="rounded"
                  />}
                </DescriptionItem>
                <DescriptionItem label="声音作者">
                  {voice.voicer || "--"}
                </DescriptionItem>
                <DescriptionItem label="声音模型">
                  {voice.ttsModel?.name || "--"}
                </DescriptionItem>
              </DescriptionContent>
            </Description>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog >
  );
}

export { VoiceDetailDialog };

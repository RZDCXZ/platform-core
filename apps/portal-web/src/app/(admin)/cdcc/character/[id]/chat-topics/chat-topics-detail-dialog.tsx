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
import { ChatTopicWithAccessPolicy } from "@/features/chat-topics";
import { useToast } from "@/hooks/use-toast";

interface ChatTopicDetailDialogProps {
  chatTopic: ChatTopicWithAccessPolicy | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function ChatTopicDetailDialog({
  chatTopic,
  open,
  onOpenChange,
}: ChatTopicDetailDialogProps) {
  const toaster = useToast();
  if (!chatTopic) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-foreground/80 flex max-h-[600px] w-[460px] !max-w-none flex-col gap-0 p-0 ">
        <DialogHeader className="h-13 border-border/40 flex justify-center border-b px-5 py-4">
          <DialogTitle className="truncate text-sm">
            查看聊天主题详细信息
          </DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="flex h-full flex-1 gap-6">
            <Description>
              <DescriptionContent className="gap-7">
                <DescriptionItem label="标题">
                  <div className="break-all text-sm">
                    {chatTopic.title || "--"}
                  </div>
                </DescriptionItem>
                <DescriptionItem label="副标题">
                  <div className="break-all text-sm">
                    {chatTopic.subtitle || "--"}
                  </div>
                </DescriptionItem>
                <DescriptionItem label="聊天主题ID">
                  <div className="flex items-center gap-2">
                    <div className="break-all text-sm">{chatTopic.id}</div>
                    <Tooltip>
                      <TooltipTrigger asChild className="flex items-center">
                        <Copy className="size-4 cursor-pointer text-primary" onClick={() => {
                          copyToClipboard(chatTopic.id);
                          toaster.success("ID已复制到剪贴板");
                        }} />
                      </TooltipTrigger>
                      <TooltipContent>复制</TooltipContent>
                    </Tooltip>
                  </div>
                </DescriptionItem>
                <DescriptionItem label="聊天主题头像">
                  {chatTopic.avatarUrl && <FilePreview
                    file={chatTopic.avatarUrl}
                    className="bg-transparent rounded"
                  />}
                </DescriptionItem>
                <DescriptionItem label="聊天主题封面图">
                  {chatTopic.coverImageUrl && <FilePreview
                    file={chatTopic.coverImageUrl}
                    className="bg-transparent rounded"
                  />}
                </DescriptionItem>
              </DescriptionContent>
            </Description>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog >
  );
}

export { ChatTopicDetailDialog };

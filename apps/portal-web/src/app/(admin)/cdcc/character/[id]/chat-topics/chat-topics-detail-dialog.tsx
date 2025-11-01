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
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="查看聊天主题详细信息"
    >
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
    </BaseDialog>
  );
}

export { ChatTopicDetailDialog };

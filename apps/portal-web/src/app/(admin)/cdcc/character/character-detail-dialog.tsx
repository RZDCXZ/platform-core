"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { Copy } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FilePreview } from "@/components/file-preview";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AccessPolicyListResult } from "@/features/access-policy";
import { CharacterWithAccessPolicy } from "@/features/character";
import { toGenderName } from "@/features/character/dto";
import { useToast } from "@/hooks/use-toast";

interface ResellerDetailDialogProps {
  character: CharacterWithAccessPolicy | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CharacterDetailDialog({
  character,
  open,
  onOpenChange,
}: ResellerDetailDialogProps) {
  const toaster = useToast();
  if (!character) return null;
  const chatTopics =
    Array.isArray(character?.accessPolicy) &&
    character?.accessPolicy?.filter(
      (item: AccessPolicyListResult) => item.resourceType === "CHAT_TOPIC"
    ) ||
    [];

  const voices =
    Array.isArray(character?.accessPolicy) &&
    character?.accessPolicy?.filter(
      (item: AccessPolicyListResult) => item.resourceType === "VOICE"
    ) ||
    [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-foreground/80 flex max-h-[600px] w-[460px] !max-w-none flex-col gap-0 p-0 ">
        <DialogHeader className="h-13 border-border/40 flex justify-center border-b px-5 py-4">
          <DialogTitle className="truncate text-sm">
            查看角色详细信息
          </DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="flex h-full flex-1 gap-6">
            <Description>
              <DescriptionContent className="gap-7">
                <DescriptionItem label="角色名称">
                  <div className="break-all text-sm">
                    {character.name || "--"}
                  </div>
                </DescriptionItem>

                <DescriptionItem label="角色 ID">
                  <div className="flex items-center gap-2">
                    <div className="break-all text-sm">{character.id}</div>
                    <Tooltip>
                      <TooltipTrigger asChild className="flex items-center">
                        <Copy className="size-4 cursor-pointer text-primary" onClick={() => {
                          copyToClipboard(character.id);
                          toaster.success("ID已复制到剪贴板");
                        }} />
                      </TooltipTrigger>
                      <TooltipContent>复制</TooltipContent>
                    </Tooltip>
                  </div>
                </DescriptionItem>
                <DescriptionItem label="角色头像">
                  {character.avatar && (<FilePreview file={character.avatar} className="rounded" />)}
                </DescriptionItem>
                <DescriptionItem label="角色性别">
                  {character.gender && toGenderName(character.gender) || "--"}
                </DescriptionItem>
                <DescriptionItem label="角色标签">
                  <div className="flex flex-wrap gap-2">
                    {character?.tags?.length
                      ? character.tags.map((tag, index) => (
                        <Badge
                          key={`resource-${index + 1}`}
                          style={{
                            color: tag.color,
                            backgroundColor: `${tag.color}1A`,
                          }}
                          className="flex h-6 items-center gap-1.5 rounded px-3 text-sm leading-tight"
                        >
                          {tag.name}
                        </Badge>
                      ))
                      : "--"}
                  </div>
                </DescriptionItem>
                <DescriptionItem label="创作者名称">
                  {character.designer?.name || "--"}
                </DescriptionItem>
                <DescriptionItem label="动画作者名称">
                  {character.animator?.name || "--"}
                </DescriptionItem>
                <DescriptionItem label="已配置聊天主题">
                  <div className="flex flex-wrap gap-2">
                    {chatTopics.length > 0
                      ? chatTopics.map((tag, index) => (
                        <Badge
                          key={`resource-${index + 1}`}
                          style={{
                            color: tag?.chatTopic?.themeColor ?? "#171717",
                            backgroundColor: tag?.chatTopic?.themeColor ? `${tag?.chatTopic?.themeColor}1A` : "#F5F5F5",
                          }}
                          className="flex h-6 items-center gap-1.5 rounded px-3 text-sm leading-tight"
                        >
                          {tag.title}
                        </Badge>
                      ))
                      : "--"}
                  </div>
                </DescriptionItem>
                <DescriptionItem label="已配置声音">
                  <div className="flex flex-wrap gap-2">
                    {voices.length > 0
                      ? voices.map((tag, index) => (
                        <Badge
                          key={`resource-${index + 1}`}
                          className="flex h-6 items-center gap-1.5 rounded px-3 text-sm leading-tight text-secondary-foreground bg-secondary "
                        >
                          {tag.title}
                        </Badge>
                      ))
                      : "--"}
                  </div>
                </DescriptionItem>
              </DescriptionContent>
            </Description>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog >
  );
}

export { CharacterDetailDialog };

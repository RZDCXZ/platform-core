"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { ymdhms } from "@repo/ts-utils/time";
import { Copy } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { BaseDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-viewer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { FigurineCard } from "@/features/figurine-card/types";
import { useToast } from "@/hooks/use-toast";
interface FigurineCardDetailDialogProps {
  figurineCard: FigurineCard | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FigurineCardDetailDialog({
  figurineCard,
  open,
  onOpenChange,
}: FigurineCardDetailDialogProps) {
  const toaster = useToast();

  if (!figurineCard) return null;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="查看F卡详情"
    >
      <Description>
        <DescriptionContent className="gap-3">
          <DescriptionItem label="F卡ID">
            {figurineCard.id}
          </DescriptionItem>

          <DescriptionItem label="CODE">
            <div className="flex items-center gap-2">
              <span >
                {figurineCard.code}
              </span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Copy
                    className="size-4 cursor-pointer text-primary"
                    size={14}
                    onClick={() => {
                      copyToClipboard(figurineCard.code);
                      toaster.success("CODE已复制到剪贴板");
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <p>复制</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </DescriptionItem>

          <DescriptionItem label="小塑像ID">
              {figurineCard.figurine?.id || "--"}
          </DescriptionItem>

          <DescriptionItem label="小塑像形象">
            {figurineCard.figurineAsset?.url ? (
              <FileThumbnail
                fileUrl={figurineCard.figurineAsset.url}
                type={figurineCard.figurineAsset.mimeType}
              />
            ) : (
              "--"
            )}
          </DescriptionItem>

          <DescriptionItem label="角色名称">
            {figurineCard.figurine?.character?.name || "--"}
          </DescriptionItem>

          <DescriptionItem label="角色头像">
            {figurineCard.characterAvatarAsset?.url ? (
              <FileThumbnail
                fileUrl={figurineCard.characterAvatarAsset.url}
                type={figurineCard.characterAvatarAsset.mimeType}
              />
            ) : (
              "--"
            )}
          </DescriptionItem>

          <DescriptionItem label="UFT ID">
              {figurineCard.uftId || "--"}
          </DescriptionItem>

          <DescriptionItem label="兑换用户ID">
              {figurineCard.useBy || "--"}
          </DescriptionItem>

          <DescriptionItem label="兑换时间">
            {figurineCard.useAt
              ? ymdhms(figurineCard.useAt)
              : "--"}
          </DescriptionItem>

          <DescriptionItem label="创建时间">
            {figurineCard.createAt
              ? ymdhms(figurineCard.createAt)
              : "--"}
          </DescriptionItem>

          <DescriptionItem label="更新时间">
            {figurineCard.updateAt
              ? ymdhms(figurineCard.updateAt)
              : "--"}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </BaseDialog>
  );
}


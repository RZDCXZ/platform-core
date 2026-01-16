"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { getFormattedPhoneNumber } from "@repo/ts-utils/phone";
import { ymdhms } from "@repo/ts-utils/time";
import { Copy, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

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
import {
  stateOptions,
  type UserFigurineToken,
} from "@/features/user-figurine-tokens";
import { useToast } from "@/hooks/use-toast";

import { getUftAction } from "./action";

interface UftDetailDialogProps {
  uft: UserFigurineToken | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UftDetailDialog({
  uft,
  open,
  onOpenChange,
}: UftDetailDialogProps) {
  const toaster = useToast();
  const [detailUft, setDetailUft] = useState<UserFigurineToken | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (uft && open) {
      setLoading(true);
      setDetailUft(null);
      getUftAction(uft.id, true)
        .then((res) => {
          if (res.success && res.data) {
            setDetailUft(res.data);
          }
        })
        .finally(() => setLoading(false));
    }
  }, [uft, open]);

  if (!uft) return null;

  const stateLabel =
    stateOptions.find((opt) => opt.value === uft.state)?.label || uft.state;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`查看UFT"${uft.nickname || uft.id}"的详情`}
    >
      <Description>
        <DescriptionContent className="gap-3">
          <DescriptionItem label="UFT ID">
            <div className="flex items-center gap-2">
              <span>{uft.id}</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Copy
                    className="text-primary size-4 cursor-pointer"
                    size={14}
                    onClick={() => {
                      copyToClipboard(uft.id);
                      toaster.success("UFT ID 已复制到剪贴板");
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <p>复制</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </DescriptionItem>

          <DescriptionItem label="名称" truncate>
            {uft.nickname || "--"}
          </DescriptionItem>

          <DescriptionItem label="状态">{stateLabel}</DescriptionItem>

          <DescriptionItem label="小塑像名称" truncate>
            {uft.figurine?.name || (
              <span className="text-muted-foreground">
                查找不到对应小塑像
              </span>
            )}
          </DescriptionItem>

          <DescriptionItem label="小塑像 ID">
            {uft.figurine?.id || (
              <span className="text-muted-foreground">
                查找不到对应小塑像
              </span>
            )}
          </DescriptionItem>

          <DescriptionItem label="小塑像形象">
            {(() => {
              // 如果小塑像被删除（没有 name），显示提示
              if (!uft.figurine?.name)
                return (
                  <span className="text-muted-foreground">
                    查找不到对应小塑像
                  </span>
                );
              const imageUrl =
                uft.figurine?.figure?.riv?.url ??
                uft.figurine?.figure?.mp4?.url ??
                uft.figurine?.figure?.gif?.url ??
                uft.figurine?.figure?.image?.url;
              return imageUrl ? (
                <FileThumbnail
                  name={uft.figurine?.name || ""}
                  fileUrl={imageUrl}
                  className="size-11"
                  rounded="default"
                />
              ) : (
                "--"
              );
            })()}
          </DescriptionItem>

          <DescriptionItem label="角色名称" truncate>
            {uft.figurine?.character?.name || (
              <span className="text-muted-foreground">查找不到对应角色</span>
            )}
          </DescriptionItem>

          <DescriptionItem label="角色 ID">
            {uft.figurine?.character?.id || (
              <span className="text-muted-foreground">查找不到对应角色</span>
            )}
          </DescriptionItem>

          <DescriptionItem label="角色头像">
            {(() => {
              // 如果角色被删除（没有 name），显示提示
              if (!uft.figurine?.character?.name)
                return (
                  <span className="text-muted-foreground">
                    查找不到对应角色
                  </span>
                );
              return uft.figurine?.character?.avatar ? (
                <FileThumbnail
                  name={uft.figurine.character.name}
                  fileUrl={uft.figurine.character.avatar}
                  className="size-11"
                  rounded="default"
                />
              ) : (
                "--"
              );
            })()}
          </DescriptionItem>

          <DescriptionItem label="所属用户手机号">
            {loading ? (
              <Loader2 className="text-muted-foreground size-4 animate-spin" />
            ) : (
              getFormattedPhoneNumber({
                dialingPrefix: "+86",
                phone: detailUft?.ownerPhone,
                defaultValue: "--",
                isMask: false,
              })
            )}
          </DescriptionItem>

          <DescriptionItem label="所属用户 ID">
            {uft.owner || "--"}
          </DescriptionItem>

          <DescriptionItem label="转移目标用户 Pal ID">
            {loading ? (
              <Loader2 className="text-muted-foreground size-4 animate-spin" />
            ) : (
              detailUft?.transferringToPalId || "--"
            )}
          </DescriptionItem>

          <DescriptionItem label="转移目标用户手机号">
            {loading ? (
              <Loader2 className="text-muted-foreground size-4 animate-spin" />
            ) : (
              getFormattedPhoneNumber({
                dialingPrefix: "+86",
                phone: detailUft?.transferringToPhone,
                defaultValue: "--",
                isMask: false,
              })
            )}
          </DescriptionItem>

          <DescriptionItem label="转移目标用户 ID">
            {uft.transferringTo || "--"}
          </DescriptionItem>

          <DescriptionItem label="获得时间">
            {uft.obtainAt ? ymdhms(uft.obtainAt) : "--"}
          </DescriptionItem>

          <DescriptionItem label="此后可转移">
            {uft.transferUnlockAt ? ymdhms(uft.transferUnlockAt) : "--"}
          </DescriptionItem>

          <DescriptionItem label="开始转移时间">
            {uft.startTransferAt ? ymdhms(uft.startTransferAt) : "--"}
          </DescriptionItem>

          <DescriptionItem label="此后可取消转移">
            {uft.withdrawableAfter ? ymdhms(uft.withdrawableAfter) : "--"}
          </DescriptionItem>

          <DescriptionItem label="创建时间">
            {uft.createAt ? ymdhms(uft.createAt) : "--"}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </BaseDialog>
  );
}

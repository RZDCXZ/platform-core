"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { Copy, PackageOpen } from "lucide-react";
import { useEffect, useState } from "react";

import { BaseDialog } from "@/components/dialog/base-dialog";
import { Spin } from "@/components/loading";
import { TextTruncate } from "@/components/text-truncate";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Character } from "@/features/character";
import { useToast } from "@/hooks/use-toast";

import { getCharacterDebugInfoAction } from "./action";
import { useCharacter } from "./use-character";

export function CharacterDebugDialog() {
  const {
    showDebugDialog,
    debugCharacterId,
    setDebugCharacterId,
    setShowDebugDialog,
  } = useCharacter();
  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(false);
  const toaster = useToast();

  useEffect(() => {
    if (debugCharacterId) {
      setLoading(true);
      getCharacterDebugInfoAction(debugCharacterId)
        .then((res) => {
          if (res.success && res.data) {
            setCharacter(res.data);
          } else {
            toaster.error(res.message || "获取角色数据失败");
            setCharacter(null);
          }
        })
        .catch(() => {
          toaster.error("获取角色数据失败");
          setCharacter(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setCharacter(null);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
  }, [debugCharacterId]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setDebugCharacterId(null);
      setShowDebugDialog(false);
    }
  };

  return (
    <BaseDialog
      open={showDebugDialog}
      onOpenChange={handleOpenChange}
      title={
        <div className="flex items-center gap-2">
          <TextTruncate
            text={`查看角色"${character?.name}"的调试信息`}
            lines={1}
          />
          {character && (
            <Tooltip>
              <TooltipTrigger>
                <Copy
                  className="cursor-pointer text-[#2962FF]"
                  onClick={() => {
                    copyToClipboard(JSON.stringify(character, null, 2));
                    toaster.success("复制成功");
                  }}
                  size={14}
                />
              </TooltipTrigger>
              <TooltipContent>
                <p>复制</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      }
      classNames={{
        content: "w-[800px] !max-w-none",
      }}
    >
      <Spin spinning={loading}>
        {character ? (
          <pre className="whitespace-pre-wrap break-words font-mono">
            {JSON.stringify(character, null, 2)}
          </pre>
        ) : (
          <div className="text-foreground/60 gap-4.5 min-h-50 flex flex-col items-center justify-center">
            <PackageOpen size={24} />
            暂无数据
          </div>
        )}
      </Spin>
    </BaseDialog>
  );
}

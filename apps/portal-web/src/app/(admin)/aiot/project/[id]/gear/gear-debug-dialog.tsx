"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { Copy, PackageOpen } from "lucide-react";
import { useEffect, useState } from "react";

import { BaseDialog } from "@/components/dialog/base-dialog";
import { Spin } from "@/components/loading";
import { TextTruncate } from "@/components/text-truncate";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Gear } from "@/features/aiot/gear";
import { useToast } from "@/hooks/use-toast";

import { getGearDebugInfoAction } from "./action";
import { useGear } from "./use-gear";

export function GearDebugDialog() {
  const { showDebugDialog, debugGearId, projectId, setDebugGearId, setShowDebugDialog } = useGear();
  const [gear, setGear] = useState<Gear | null>(null);
  const [loading, setLoading] = useState(false);
  const toaster = useToast();

  useEffect(() => {
    if (debugGearId && projectId) {
      setLoading(true);
      getGearDebugInfoAction(projectId, debugGearId)
        .then((res) => {
          if (res.success && res.data) {
            setGear(res.data);
          } else {
            toaster.error(res.message || "获取调试信息数据失败");
            setGear(null);
          }
        })
        .catch(() => {
          toaster.error("获取调试信息数据失败");
          setGear(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setGear(null);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
  }, [debugGearId, projectId]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setDebugGearId(null);
      setShowDebugDialog(false);
    }
  };

  return (
    <BaseDialog
      open={showDebugDialog}
      onOpenChange={handleOpenChange}
      title={
        <div className="flex items-center gap-2">
          <TextTruncate text={`查看设备"${gear?.eid}"的调试信息`} lines={1} />
          {gear && (
            <Tooltip>
              <TooltipTrigger>
                <Copy
                  className="text-[#2962FF] cursor-pointer"
                  onClick={() => {
                    copyToClipboard(
                      JSON.stringify(gear, null, 2),
                    );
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
        {gear ? (
          <pre className="whitespace-pre-wrap break-words font-mono">
            {JSON.stringify(gear, null, 2)}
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


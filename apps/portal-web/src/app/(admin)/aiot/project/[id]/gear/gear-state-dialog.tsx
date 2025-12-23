"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { Copy, PackageOpen } from "lucide-react";
import { useEffect, useState } from "react";

import { BaseDialog } from "@/components/dialog/base-dialog";
import { Spin } from "@/components/loading";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getGearState } from "@/features/aiot/gear";
import type { GearStateResult } from "@/features/aiot/gear/type";
import { useToast } from "@/hooks/use-toast";

import { useGear } from "./use-gear";

export function GearStateDialog() {
  const { showStateDialog, stateGearId, setStateGearId, setShowStateDialog } = useGear();
  const [state, setState] = useState<GearStateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const toaster = useToast();

  useEffect(() => {
    if (stateGearId) {
      setLoading(true);
      getGearState(stateGearId)
        .then((data) => {
          setState(data);
        })
        .catch(() => {
          toaster.error("获取设备实时状态失败");
          setState(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setState(null);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
  }, [stateGearId]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setStateGearId(null);
      setShowStateDialog(false);
    }
  };

  return (
    <BaseDialog
      open={showStateDialog}
      onOpenChange={handleOpenChange}
      title={
        <div className="flex items-center gap-2">
          <div>实时状态</div>
          {state && (
            <Tooltip>
              <TooltipTrigger>
                <Copy
                  className="text-[#2962FF] cursor-pointer"
                  onClick={() => {
                    copyToClipboard(
                      JSON.stringify(state, null, 2),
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
        title: "text-lg",
        content: "w-[800px] !max-w-none",
      }}
    >
      <Spin spinning={loading}>
        {state ? (
          <pre className="whitespace-pre-wrap break-words font-mono">
            {JSON.stringify(state, null, 2)}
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


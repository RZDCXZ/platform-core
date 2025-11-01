"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { Copy } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { BaseDialog } from "@/components/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DeviceSeries } from "@/features/device-series";
import { useToast } from "@/hooks/use-toast";

interface DeviceSeriesDetailDialogProps {
  deviceSeries: DeviceSeries | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function DeviceSeriesDetailDialog({
  deviceSeries,
  open,
  onOpenChange,
}: DeviceSeriesDetailDialogProps) {
  const toaster = useToast();
  if (!deviceSeries) return null;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="查看设备系列详细信息"
    >
      <Description>
        <DescriptionContent className="gap-7">
          <DescriptionItem label="设备系列名称">
            <div className="break-all text-sm">
              {deviceSeries.seriesName || "--"}
            </div>
          </DescriptionItem>
          <DescriptionItem label="系列ID">
            <div className="flex items-center gap-2">
              <div className="break-all text-sm">{deviceSeries.id}</div>
              <Tooltip>
                <TooltipTrigger asChild className="flex items-center">
                  <Copy
                    className="text-primary size-4 cursor-pointer"
                    onClick={() => {
                      copyToClipboard(deviceSeries.id);
                      toaster.success("ID已复制到剪贴板");
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent>复制</TooltipContent>
              </Tooltip>
            </div>
          </DescriptionItem>
          <DescriptionItem label="系列编号">
            {deviceSeries.seriesNo || "--"}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </BaseDialog>
  );
}

export { DeviceSeriesDetailDialog };

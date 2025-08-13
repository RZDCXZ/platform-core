"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import { Copy } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-foreground/80 flex max-h-[600px] w-[460px] !max-w-none flex-col gap-0 p-0 ">
        <DialogHeader className="h-13 border-border/40 flex justify-center border-b px-5 py-4">
          <DialogTitle className="truncate text-sm">
            查看设备系列详细信息
          </DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="flex h-full flex-1 gap-6">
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
                        <Copy className="size-4 cursor-pointer text-primary" onClick={() => {
                          copyToClipboard(deviceSeries.id);
                          toaster.success("ID已复制到剪贴板");
                        }} />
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
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog >
  );
}

export { DeviceSeriesDetailDialog };

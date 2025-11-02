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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Reseller } from "@/features/reseller";
import { useToast } from "@/hooks/use-toast";

interface ResellerDetailDialogProps {
  reseller: Reseller | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function ResellerDetailDialog({
  reseller,
  open,
  onOpenChange,
}: ResellerDetailDialogProps) {
  const toaster = useToast();
  if (!reseller) return null;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="查看经销商详细信息"
    >
      <Description>
        <DescriptionContent className="gap-7">
          <DescriptionItem label="经销商名">
            <div className="break-all text-sm">{reseller.name || "--"}</div>
          </DescriptionItem>

          <DescriptionItem label="经销商ID">
            <div className="flex items-center gap-2">
              <div className="break-all text-sm">{reseller.id}</div>
              <Tooltip>
                <TooltipTrigger asChild className="flex items-center">
                  <Copy
                    className="text-primary size-4 cursor-pointer"
                    onClick={() => {
                      copyToClipboard(reseller.id);
                      toaster.success("ID已复制到剪贴板");
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent>复制</TooltipContent>
              </Tooltip>
            </div>
          </DescriptionItem>

          <DescriptionItem label="最近出库数量">
            {reseller.lastOutboundQty || "--"}
          </DescriptionItem>

          <DescriptionItem label="最近出库时间">
            <div className="text-sm">
              {ymdhms(reseller.lastOutboundAt ?? "--")}
            </div>
          </DescriptionItem>

          <DescriptionItem label="总出库数量">
            {reseller.totalOutboundQty || "--"}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </BaseDialog>
  );
}

export { ResellerDetailDialog };

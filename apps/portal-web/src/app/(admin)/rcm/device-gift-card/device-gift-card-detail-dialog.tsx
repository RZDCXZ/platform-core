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
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DeviceGiftCard } from "@/features/device-gift-card/type";
import { Order } from "@/features/order";
import { useToast } from "@/hooks/use-toast";

interface ResellerDetailDialogProps {
  deviceGiftCard: DeviceGiftCard | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function DeviceGiftCardDetailDialog({
  deviceGiftCard,
  open,
  onOpenChange,
}: ResellerDetailDialogProps) {
  const toaster = useToast();
  if (!deviceGiftCard) return null;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="查看设备礼品卡详情"
    >
      <Description>
        <DescriptionContent className="gap-7">
          <DescriptionItem label="CODE">
            <div className="flex items-center gap-2">
              <div className="break-all text-sm">{deviceGiftCard.code}</div>
              <Tooltip>
                <TooltipTrigger asChild className="flex items-center">
                  <Copy
                    className="text-primary size-4 cursor-pointer"
                    onClick={() => {
                      copyToClipboard(deviceGiftCard.code);
                      toaster.success("CODE已复制到剪贴板");
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent>复制</TooltipContent>
              </Tooltip>
            </div>
          </DescriptionItem>

          <DescriptionItem label="促销名">
            <div className="break-all text-sm">
              {deviceGiftCard.campaign.name}
            </div>
          </DescriptionItem>

          <DescriptionItem label="促销ID">
            {deviceGiftCard.campaign.id}
          </DescriptionItem>

          <DescriptionItem label="兑换截止时间">
            {deviceGiftCard.campaign?.expireAt
              ? ymdhms(deviceGiftCard.campaign.expireAt)
              : null}
          </DescriptionItem>

          <DescriptionItem label="标签">
            <div className="flex flex-wrap gap-2">
              {deviceGiftCard?.tags?.length
                ? deviceGiftCard.tags.map((tag, index) => (
                    <Badge
                      key={`tag-${index + 1}`}
                      className="bg-foreground/10 text-foreground rounded-lg font-normal"
                    >
                      {tag}
                    </Badge>
                  ))
                : "--"}
            </div>
          </DescriptionItem>

          <DescriptionItem label="创建日期">
            {deviceGiftCard.createAt ? ymdhms(deviceGiftCard.createAt) : null}
          </DescriptionItem>

          <DescriptionItem label="使用日期">
            {deviceGiftCard.useAt ? ymdhms(deviceGiftCard.useAt) : null}
          </DescriptionItem>

          <DescriptionItem label="使用者ID">
            {deviceGiftCard.uid}
          </DescriptionItem>

          <DescriptionItem label="使用者设备SN">
            {deviceGiftCard.sn}
          </DescriptionItem>

          <DescriptionItem label="使用者虚拟设备ID">
            {deviceGiftCard?.virtualDevice?.id}
          </DescriptionItem>

          <DescriptionItem label="订单ID">
            <div className="break-all text-sm">
              {deviceGiftCard?.orders && deviceGiftCard.orders.length > 0
                ? deviceGiftCard.orders
                    .map((order: Order) => order.id)
                    .join("; ")
                : "--"}
            </div>
          </DescriptionItem>

          <DescriptionItem label="订阅ID">
            {deviceGiftCard.subscription?.id}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </BaseDialog>
  );
}

export { DeviceGiftCardDetailDialog };

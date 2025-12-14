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
import { GiftCard } from "@/features/gift-card";
import { Order } from "@/features/order";
import { useToast } from "@/hooks/use-toast";

import { useGiftCard } from "./use-gift-card";

interface GiftCardDetailDialogProps {
  giftCard: GiftCard | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function GiftCardDetailDialog({
  giftCard,
  open,
  onOpenChange,
}: GiftCardDetailDialogProps) {
  const toaster = useToast();
  const { mfrs, sellers } = useGiftCard();
  if (!giftCard) return null;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="查看通用礼品卡详情"
    >
      <Description>
        <DescriptionContent className="gap-7">
          <DescriptionItem label="CODE">
            <div className="flex items-center gap-2">
              <div className="break-all text-sm">{giftCard.code}</div>
              <Tooltip>
                <TooltipTrigger asChild className="flex items-center">
                  <Copy
                    className="text-primary size-4 cursor-pointer"
                    onClick={() => {
                      copyToClipboard(giftCard.code);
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
              {giftCard.generalCampaign.name}
            </div>
          </DescriptionItem>

          <DescriptionItem label="促销ID">
            {giftCard.generalCampaign.id}
          </DescriptionItem>

          <DescriptionItem label="生产批次">{giftCard.week}</DescriptionItem>

          <DescriptionItem label="兑换截止时间">
            {giftCard.expireAt ? ymdhms(giftCard.expireAt) : "--"}
          </DescriptionItem>

          <DescriptionItem label="标签">
            <div className="flex flex-wrap gap-2">
              {giftCard?.tags?.length
                ? giftCard.tags.map((tag, index) => (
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

          <DescriptionItem label="销售渠道">
            <div className="break-all text-sm">
              {sellers.find((item) => (item.id = giftCard.deviceSellerId))
                ?.sellerName ?? "--"}
            </div>
          </DescriptionItem>

          <DescriptionItem label="制造商">
            <div className="break-all text-sm">
              {mfrs.find((item) => (item.id = giftCard.deviceMfrId))?.mfrName ??
                "--"}
            </div>
          </DescriptionItem>

          <DescriptionItem label="创建日期">
            {giftCard.createAt ? ymdhms(giftCard.createAt) : "--"}
          </DescriptionItem>

          <DescriptionItem label="使用日期">
            {giftCard.useAt ? ymdhms(giftCard.useAt) : "--"}
          </DescriptionItem>

          <DescriptionItem label="使用者ID">
            {giftCard.uid || "--"}
          </DescriptionItem>

          <DescriptionItem label="订单ID">
            <div className="break-all text-sm">
              {giftCard?.orders && giftCard.orders.length > 0
                ? giftCard.orders.map((order: Order) => order.id).join("; ")
                : "--"}
            </div>
          </DescriptionItem>

          <DescriptionItem label="订阅ID">
            {giftCard.subscription?.id || "--"}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </BaseDialog>
  );
}

export { GiftCardDetailDialog };

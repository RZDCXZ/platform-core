"use client";

import { BaseDialog } from "@/components/dialog";
import { TextTruncate } from "@/components/text-truncate";
import { Plan, toPlanChannelText } from "@/features/plan";

interface ViewChannelDialogProps {
  plan: Plan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planTitle: string;
}

export function ViewChannelDialog({
  plan,
  open,
  onOpenChange,
  planTitle,
}: ViewChannelDialogProps) {
  if (!plan) return null;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`查看套餐"${planTitle}"的支付渠道`}
      buttons={{
        showConfirm: true,
        showCancel: true,
        onConfirm: () => {
          onOpenChange(false);
        },
        onCancel: () => {
          onOpenChange(false);
        },
      }}
    >
      <div className="text-sm">
        <div className="space-y-2">
          {plan.channelItems && plan.channelItems.length > 0 ? (
            plan.channelItems.map((item, index) => (
              <div
                key={index}
                className="flex items-center h-9 py-2 px-3 gap-2"
              >
                <div className=" min-w-[100px] h-full">
                  {toPlanChannelText(item.channel)}
                </div>
                <div className="bg-foreground/20 h-5 w-[1px]" />
                <div className="flex-1 min-w-0 h-full">
                  <TextTruncate text={item.config || ""} lines={1} />
                </div>
              </div>
            ))
          ) : (
            <span className="text-sm text-muted-foreground">暂无支付渠道</span>
          )}
        </div>
      </div>
    </BaseDialog>
  );
}


"use client";

import { BaseDialog } from "@/components/dialog";
import { Plan, toPlanChannelText } from "@/features/plan";

interface ViewChannelDialogProps {
  plan: Plan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewChannelDialog({
  plan,
  open,
  onOpenChange,
}: ViewChannelDialogProps) {
  if (!plan) return null;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="查看支付渠道"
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
        <div className="text-sm text-foreground/60 mb-2">
          支付渠道
        </div>
        <div className="space-y-2">
          {plan.channelItems && plan.channelItems.length > 0 ? (
            plan.channelItems.map((item, index) => (
              <div
                key={index}
                className="flex items-center h-9 py-2 px-3 gap-2"
              >
                <div className=" min-w-[72px] h-full">
                  {toPlanChannelText(item.channel)}
                </div>
                <div className="bg-foreground/20 h-5 w-[1px]" />
                <span className="  h-full">
                  {item.config}
                </span>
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


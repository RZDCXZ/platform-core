"use client";

import { updatePlanAction } from "@/app/(admin)/rcm/plan/action";
import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { Plan } from "@/features/plan";

import { ChannelItemsList } from "./channel-items-list";
import { createChannelItemsSchema } from "./schema";

interface EditChannelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: Plan | null;
  planTitle: string;
}

export function EditChannelDialog({
  open,
  onOpenChange,
  plan,
  planTitle,
}: EditChannelDialogProps) {
  // 获取初始 channelItems
  const getInitialChannelItems = () => {
    if (plan?.channelItems && plan.channelItems.length > 0) {
      return plan.channelItems.map((item) => ({
        channel: item.channel,
        config: item.config,
      }));
    }
    return [{ channel: undefined, config: "" }];
  };

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createChannelItemsSchema(),
    defaultValues: {
      channelItems: getInitialChannelItems(),
    },
    deps: [plan?.id],
    async onSubmit(data, { toast, close, setError }) {
      if (!plan) return;

      try {
        const updateDto = {
          channelItems: data.channelItems
            .filter(
              (item) =>
                item.channel && item.config && item.config.trim().length > 0,
            )
            .map((item) => ({
              channel: item.channel!,
              config: item.config!,
            })),
        };

        const result = await updatePlanAction(plan.id, updateDto);
        if (result.success) {
          toast.success("支付渠道更新成功");
          close();
          onOpenChange(false);
        } else if (result.errors) {
          // 处理字段级错误
          Object.entries(result.errors).forEach(([key, value]) => {
            setError(key as keyof typeof data, {
              message: value as string,
            });
          });
        } else {
          toast.error(result.message || "更新失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  if (!plan) return null;

  return (
    <FormDialog
      title={`编辑套餐"${planTitle}"的支付渠道`}
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
      classNames={{
        content: "h-[600px]",
      }}
    >
      <ChannelItemsList control={form.control} showLabel={false} />
    </FormDialog>
  );
}

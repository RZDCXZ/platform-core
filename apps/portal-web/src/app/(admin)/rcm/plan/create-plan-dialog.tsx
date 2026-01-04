"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { planPeriodOptions, planTypeOptions } from "@/features/plan/dto";

import { createPlanAction } from "./action";
import { ChannelItemsList } from "./components/channel-items-list";
import { createPlanSchema, type CreatePlanSchemaType } from "./schema";
import { usePlan } from "./use-plan";

export function CreatePlanDialog() {
  const { showCreateDialog, setShowCreateDialog } = usePlan();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createPlanSchema,
    defaultValues: {
      name: "",
      channelItems: [{ channel: undefined, config: "" }],
      type: undefined,
      period: undefined,
      discountPrice: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      try {
        const createDto = {
          ...data,
          channelItems: data.channelItems
            .filter(
              (item) =>
                item.channel && item.config && item.config.trim().length > 0,
            )
            .map((item) => ({
              channel: item.channel!,
              config: item.config!,
            })),
          enableFirsttimePrice: false, // 默认关闭
        };

        const result = await createPlanAction(createDto);
        if (result.success) {
          toast.success("套餐创建成功");
          close();
          setShowCreateDialog(false);
        } else if (result.errors) {
          // 处理字段级错误
          Object.entries(result.errors).forEach(([key, value]) => {
            setError(key as keyof CreatePlanSchemaType, {
              message: value as string,
            });
          });
        } else {
          toast.error(result.message || "创建失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    setShowCreateDialog(newOpen);
  };

  return (
    <FormDialog
      title="新建套餐"
      open={showCreateDialog}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="套餐名"
        placeholder="请输入"
        name="name"
        control={form.control}
        allowClear
      />
      <ChannelItemsList control={form.control} />
      <FormCombobox
        label="属性"
        placeholder="请选择"
        name="type"
        control={form.control}
        options={planTypeOptions}
        allowClear
      />
      <FormCombobox
        label="时长"
        placeholder="请选择"
        name="period"
        control={form.control}
        options={planPeriodOptions}
        allowClear
      />
      <FormInput
        control={form.control}
        name="discountPrice"
        placeholder="请输入"
        label="优惠价"
        allowClear
      />
    </FormDialog>
  );
}

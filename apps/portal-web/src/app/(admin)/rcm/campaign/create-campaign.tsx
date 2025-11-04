"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDatePicker } from "@/components/forms/date-picker";
import { FormInput } from "@/components/forms/input";
import dayjs from "@/dayjs-config";

import { createCampaignAction } from "./action";
import { createCampaignSchema, CreateCampaignSchemaType } from "./schema";
import { useCampaign } from "./use-campaign";
export function CreateCampaignModal() {
  const { showCreateModal, setShowCreateModal, planOptions } = useCampaign();

  const isOpen = showCreateModal;

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createCampaignSchema,
    defaultValues: {
      name: "",
      quantity: undefined,
      planId: "",
      expireAt: dayjs().endOf("day").toDate(),
    },
    async onSubmit(data: CreateCampaignSchemaType, { toast, close, setError }) {
      try {
        const response = await createCampaignAction(data);
        if (response.success) {
          toast.success("促销创建成功");
          close();
          setShowCreateModal(false);
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateCampaignSchemaType, {
              message: value,
            });
          });
        } else {
          // 处理全局错误
          toast.error(response.message || "操作失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setShowCreateModal(false);
    }
  };

  return (
    <FormDialog
      title="新建促销"
      open={isOpen}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="name"
        label="促销名"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
      <FormCombobox
        classNames="border-[0.5px] h-9 text-sm"
        control={form.control}
        name="planId"
        options={planOptions}
        placeholder="请选择"
        allowClear
        label="套餐"
        searchAble
      />

      <FormInput
        control={form.control}
        classNames={{
          wrapper: "border-[1px]",
        }}
        name="quantity"
        type="number"
        min="1"
        step="1"
        placeholder="请输入"
        label="数量"
        labelTooltip="若套餐类型为订阅，那么连续到期后续订 n 个周期；若套餐类型为单次，则直接创建 n 个订单"
      />
      <FormDatePicker
        classNames={{
          wrapper: "h-9 text-sm!",
        }}
        control={form.control}
        name="expireAt"
        label="兑换截止时间"
        placeholder="请选择"
        allowClear={false}
        showTime={true}
      />
    </FormDialog>
  );
}

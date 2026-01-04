"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { FormCampaignSelect } from "@/features/campaign/react/campaign-select";
import { FormDeviceGiftCardTagSelect } from "@/features/device-gift-card/react";

import { createDeviceGiftCardAction } from "./action";
import {
  createDeviceGiftCardSchema,
  CreateDeviceGiftCardSchemaType,
} from "./schema";
import { useDeviceGiftCard } from "./use-device-gift-card";

export function CreateDeviceGiftCardDialog() {
  const { showCreateDialog, setShowCreateDialog, planOptions } =
    useDeviceGiftCard();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createDeviceGiftCardSchema,
    defaultValues: {
      code: "",
      campaignId: "",
      tags: [],
    },
    async onSubmit(
      data: CreateDeviceGiftCardSchemaType,
      { toast, close, setError },
    ) {
      try {
        const response = await createDeviceGiftCardAction(data);
        if (response.success) {
          toast.success("设备礼品卡创建成功");
          close();
          setShowCreateDialog(false);
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateDeviceGiftCardSchemaType, {
              message: value,
            });
          });
        } else {
          toast.error(response.message || "创建失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setShowCreateDialog(false);
    }
  };

  return (
    <FormDialog
      title="新建设备礼品卡"
      open={showCreateDialog}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormCampaignSelect
        name="campaignId"
        label="促销名"
        control={form.control}
        placeholder="请选择促销"
        allowClear
        searchAble
        planOptions={planOptions}
        filterDeletedPlans={true}
      />
      <FormInput
        name="code"
        label="code"
        control={form.control}
        placeholder="请输入"
        prefix="DGC"
        allowClear
      />
      <FormDeviceGiftCardTagSelect
        name="tags"
        label="标签"
        control={form.control}
      />
    </FormDialog>
  );
}

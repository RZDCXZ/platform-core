"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormNumberInput } from "@/components/forms/number-input";
import { FormCampaignSelect } from "@/features/campaign/react/campaign-select";
import { FormDeviceGiftCardTagSelect } from "@/features/device-gift-card/react";

import { createDgcGenRecordAction } from "./action";
import {
  CreateDgcGenRecordSchemaType,
  createDgcGenRecordSchema,
} from "./schema";
import { useDgcGenRecord } from "./use-dgc-gen-record";

interface CreateDgcGenRecordProps {
  onClose: () => void;
  open: boolean;
}

export function CreateDgcGenRecord({ onClose, open }: CreateDgcGenRecordProps) {
  const { planOptions } = useDgcGenRecord();
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createDgcGenRecordSchema,
    defaultValues: {
      quantity: 1,
      campaignId: "",
      tags: [],
    },
    async onSubmit(
      data: CreateDgcGenRecordSchemaType,
      { toast, close, setError },
    ) {
      try {
        const response = await createDgcGenRecordAction(data);
        if (response.success) {
          toast.success("设备礼品卡批量创建成功");
          close();
          onClose();
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateDgcGenRecordSchemaType, {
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

  const handleOpenChange = (_open: boolean) => {
    if (!_open) {
      onClose();
    }
  };

  return (
    <FormDialog
      title="批量创建设备礼品卡"
      open={open}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormCampaignSelect
        name="campaignId"
        label="促销"
        control={form.control}
        placeholder="请选择促销"
        allowClear
        searchAble
        planOptions={planOptions}
        filterDeletedPlans={true}
      />
      <FormNumberInput
        name="quantity"
        label="数量"
        control={form.control}
        placeholder="请输入"
      />
      <FormDeviceGiftCardTagSelect
        name="tags"
        label="标签"
        control={form.control}
      />
    </FormDialog>
  );
}

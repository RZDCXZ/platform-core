"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormNumberInput } from "@/components/forms/number-input";
import { FormGeneralCampaignSelect } from "@/features/general-campaign/react/campaign-select";
import { FormGiftCardTagSelect } from "@/features/gift-card/react";

import { createGicGenRecordAction } from "./action";
import {
  createGicGenRecordSchema,
  CreateGicGenRecordSchemaType,
} from "./schema";
import { useGicGenRecord } from "./use-gic-gen-record";

interface CreateGicGenRecordProps {
  onClose: () => void;
  open: boolean;
}

export function CreateGicGenRecord({ onClose, open }: CreateGicGenRecordProps) {
  const { sellerOptions, mfrOptions } = useGicGenRecord();
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createGicGenRecordSchema,
    defaultValues: {
      quantity: 1,
      generalCampaignId: "",
      tags: [],
      year: undefined,
      week: undefined,
      deviceMfrId: "",
      deviceSellerId: "",
    },
    async onSubmit(
      data: CreateGicGenRecordSchemaType,
      { toast, close, setError },
    ) {
      try {
        const response = await createGicGenRecordAction(data);
        if (response.success) {
          toast.success("通用礼品卡批量创建成功");
          close();
          onClose();
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateGicGenRecordSchemaType, {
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
      title="批量创建通用礼品卡"
      open={open}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormGeneralCampaignSelect
        name="generalCampaignId"
        label="促销"
        control={form.control}
        placeholder="请选择促销"
        allowClear
        searchAble
      />
      <FormNumberInput
        name="quantity"
        label="数量"
        control={form.control}
        placeholder="请输入"
      />
      <div className="grid grid-cols-2 items-start gap-2">
        <FormNumberInput
          name="year"
          label="批次"
          labelTooltip="生产年份必须介于2025到2040之间。生产周数必须介于1到53之间。"
          control={form.control}
          placeholder="年份"
        />
        <FormNumberInput
          name="week"
          label="&nbsp;"
          control={form.control}
          placeholder="周数"
        />
      </div>
      <FormCombobox
        name="deviceSellerId"
        label="销售渠道"
        control={form.control}
        options={sellerOptions}
        placeholder="请选择销售渠道"
        allowClear
        searchAble
      />
      <FormCombobox
        name="deviceMfrId"
        label="制造商"
        control={form.control}
        options={mfrOptions}
        placeholder="请选择制造商"
        allowClear
        searchAble
      />
      <FormGiftCardTagSelect name="tags" label="标签" control={form.control} />
    </FormDialog>
  );
}

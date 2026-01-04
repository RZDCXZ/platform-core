"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormNumberInput } from "@/components/forms/number-input/form-number-input";
import { FormWeekPicker } from "@/components/forms/week-picker";
import dayjs from "@/dayjs-config";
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
  const { sellerOptions, mfrOptions, planOptions } = useGicGenRecord();
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createGicGenRecordSchema,
    defaultValues: {
      quantity: 1,
      generalCampaignId: "",
      tags: [],
      batchDate: undefined,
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
        planOptions={planOptions}
        filterDeletedPlans={true}
      />
      <FormNumberInput
        name="quantity"
        label="数量"
        control={form.control}
        placeholder="请输入"
      />
      <FormWeekPicker
        name="batchDate"
        label="批次"
        control={form.control}
        placeholder="请选择日期"
        minDate={dayjs().startOf("year").toDate()}
        maxDate={dayjs().add(15, "year").endOf("year").toDate()}
        weekFormat={(date, weeks) => {
          const year = date.getFullYear();
          const batch = `${year}${String(weeks).padStart(2, "0")}`;
          return `批次: ${batch}`;
        }}
      />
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

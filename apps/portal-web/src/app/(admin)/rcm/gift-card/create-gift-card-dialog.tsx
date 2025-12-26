"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { FormWeekPicker } from "@/components/forms/week-picker";
import dayjs from "@/dayjs-config";
import { FormGeneralCampaignSelect } from "@/features/general-campaign/react/campaign-select";
import { FormGiftCardTagSelect } from "@/features/gift-card/react";

import { createGiftCardAction } from "./action";
import { createGiftCardSchema, CreateGiftCardSchemaType } from "./schema";
import { useGiftCard } from "./use-gift-card";

interface CreateGiftCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateGiftCardDialog({
  open,
  onOpenChange,
}: CreateGiftCardDialogProps) {
  const { sellerOptions, mfrOptions, tags, planOptions } = useGiftCard();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createGiftCardSchema,
    defaultValues: {
      generalCampaignId: "",
      code: "",
      tags: [],
      batchDate: undefined,
      deviceSellerId: "",
      deviceMfrId: "",
      isActive: true,
    },
    async onSubmit(data: CreateGiftCardSchemaType, { toast, close, setError }) {
      try {
        const response = await createGiftCardAction(data);
        if (response.success) {
          toast.success("通用礼品卡创建成功");
          close();
          onOpenChange(false);
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateGiftCardSchemaType, {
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

  return (
    <FormDialog
      title="新建通用礼品卡"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      {/* 促销选择 */}
      <FormGeneralCampaignSelect
        name="generalCampaignId"
        label="促销名"
        control={form.control}
        placeholder="请选择促销"
        allowClear
        searchAble
        planOptions={planOptions}
        filterDeletedPlans={true}
      />

      {/* Code输入 */}
      <FormInput
        name="code"
        label="Code"
        control={form.control}
        placeholder="请输入12位code"
        prefix="GIC"
        allowClear
      />

      {/* 标签选择 */}
      <FormGiftCardTagSelect
        name="tags"
        label="标签"
        control={form.control}
        tags={tags}
      />

      {/* 批次选择 */}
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

      {/* 销售渠道选择 */}
      <FormCombobox
        name="deviceSellerId"
        label="销售渠道"
        control={form.control}
        options={sellerOptions}
        placeholder="请选择销售渠道"
        allowClear
        searchAble
      />

      {/* 制造商选择 */}
      <FormCombobox
        name="deviceMfrId"
        label="制造商"
        control={form.control}
        options={mfrOptions}
        placeholder="请选择制造商"
        allowClear
        searchAble
      />
    </FormDialog>
  );
}

"use client";

import dayjs from "@repo/ts-utils/dayjs";
import { X, Check } from "lucide-react";
import { UseFormReturn } from "react-hook-form";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDatePicker } from "@/components/forms/date-picker";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { DialogBody, DialogFooter } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";

import { CreateProductionSchemaType } from "./schema";

interface Option {
  label: string;
  value: string;
}

interface DialogFormStepProps {
  form: UseFormReturn<CreateProductionSchemaType>;
  mfrOptions: Option[];
  sellerOptions: Option[];
  seriesOptions: Option[];
  productOptions: Option[];
  onNext: () => void;
  onCancel: () => void;
}

export function DialogFormStep({
  form,
  mfrOptions,
  sellerOptions,
  seriesOptions,
  productOptions,
  onNext,
  onCancel,
}: DialogFormStepProps) {
  return (
    <>
      <DialogBody className="p-0" >
        <Form {...form}>
          <form className="space-y-4 px-5">
            <div className="flex flex-col gap-3">
              <FormCombobox
                classNames="border-[0.5px] h-9 text-sm"
                control={form.control}
                name="mfrId"
                options={mfrOptions}
                placeholder="请选择"
                allowClear
                label="制造商"
              />

              <FormCombobox
                classNames="border-[0.5px] h-9 text-sm"
                control={form.control}
                name="sellerId"
                options={sellerOptions}
                placeholder="请选择"
                allowClear
                label="销售渠道"
              />

              <FormDatePicker
                classNames={{
                  wrapper: "h-9 text-sm!",
                }}
                control={form.control}
                name="selectedDate"
                label="创建批次"
                placeholder="请选择"
                allowClear={false}
                minDate={dayjs().startOf("year").toDate()}
                maxDate={dayjs().add(15, "year").endOf("year").toDate()}
              />

              <FormCombobox
                classNames="border-[0.5px] h-9 text-sm"
                control={form.control}
                name="seriesId"
                options={seriesOptions}
                placeholder="请选择"
                allowClear
                label="设备系列"
              />

              <FormCombobox
                classNames="border-[0.5px] h-9 text-sm"
                control={form.control}
                name="productId"
                options={productOptions}
                placeholder="请选择"
                allowClear
                label="产品"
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
                label="创建数量"
              />
            </div>
          </form>
        </Form>
      </DialogBody>

      <DialogFooter className="border-border gap-3! border-t px-5 py-3">
        <Button onClick={onNext} size="sm" className="rounded-lg">
          <Check className="size-4" />
          下一步
        </Button>
        <Button
          variant="outline"
          onClick={onCancel}
          size="sm"
          className="rounded-lg"
        >
          <X className="size-4" />
          取消
        </Button>
      </DialogFooter>
    </>
  );
}

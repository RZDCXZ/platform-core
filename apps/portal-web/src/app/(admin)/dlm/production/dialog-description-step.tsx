"use client";

import dayjs from "@repo/ts-utils/dayjs";
import { X, Check } from "lucide-react";

import { Description, DescriptionItem } from "@/components/description";
import { Button } from "@/components/ui/button";
import { DialogBody, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { convertDateToBatch } from "@/lib/date";

import { CreateProductionSchemaType } from "./schema";

interface Option {
  label: string;
  value: string;
}

interface DialogDescriptionStepProps {
  formValues: CreateProductionSchemaType;
  mfrOptions: Option[];
  sellerOptions: Option[];
  seriesOptions: Option[];
  productOptions: Option[];
  onConfirm: () => void;
  onBack: () => void;
}

export function DialogDescriptionStep({
  formValues,
  mfrOptions,
  sellerOptions,
  seriesOptions,
  productOptions,
  onConfirm,
  onBack,
}: DialogDescriptionStepProps) {
  return (
    <>
      <DialogBody className="p-0" >
        <DialogDescription className="text-foreground px-5 text-sm">
          {`确认按照以下设置生产${formValues.quantity}个设备吗？`}
        </DialogDescription>

        <Description className="space-y-4 px-5">
          <DescriptionItem label="制造商">
            {
              mfrOptions.find((option) => option.value === formValues.mfrId)
                ?.label
            }
          </DescriptionItem>
          <DescriptionItem label="销售渠道">
            {
              sellerOptions
                .find((option) => option.value === formValues.sellerId)
                ?.label
            }
          </DescriptionItem>
          <DescriptionItem label="创建批次">
            {formValues.selectedDate
              ? `${dayjs(formValues.selectedDate).format("YYYY年M月D日")}（批次号：${convertDateToBatch(formValues.selectedDate)}）`
              : ""}
          </DescriptionItem>
          <DescriptionItem label="设备系列">
            {
              seriesOptions
                .find(
                  (option) =>
                    option.value === formValues.seriesId
                )
                ?.label
            }
          </DescriptionItem>
          <DescriptionItem label="产品">
            {
              productOptions
                .find(
                  (option) =>
                    option.value === formValues.productId
                )
                ?.label
            }
          </DescriptionItem>
        </Description>
      </DialogBody>
      <DialogFooter className="border-border gap-3! border-t px-5 py-3">
        <Button onClick={onConfirm} size="sm" className="rounded-lg">
          <Check className="size-4" />
          确定
        </Button>
        <Button
          variant="outline"
          onClick={onBack}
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

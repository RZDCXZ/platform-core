"use client";

import { Archive, Check, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { FormProvider } from "react-hook-form";

import { useStockItem } from "@/app/(admin)/stock/items/use-stock-item";
import { BatchTable } from "@/components/batch-executor";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { BaseSheet } from "@/components/sheet";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { UploadableTextarea } from "@/components/uploadable-textarea";
import { deviceStockStatusUiList } from "@/features/device";
import { stockTxnOutboundTypeUiList } from "@/features/stock";

import { updateStockStatusColumns } from "./update-stock-status.columns";
import { useUpdateStockStatus } from "./use-update-stock-status";

export function UpdateStockStatus() {
  const [open, setOpen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const {
    watch,
    setValue,
    statusToUpdate,
    handleUpdateStatus,
    setStatusToUpdate,
    setShowProcess,
    showProcess,
    handleSubmitSnList,
    updateDtos,
    control,
    formMethods,
  } = useUpdateStockStatus();
  const { resellers } = useStockItem();
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <ResponsiveButton
            icon={Archive}
            label="修改库存状态"
            className="rounded-lg border"
            variant="ghost"
            size="sm"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {deviceStockStatusUiList.map((item) => (
            <DropdownMenuItem
              key={item.value}
              onSelect={(e) => {
                e.stopPropagation();
                setValue("snList", []);
                setValue("outboundType", "WHOLESALE");
                setValue("resellerId", "");
                setStatusToUpdate(item);
                setOpen(true);
              }}
            >
              <div className="flex flex-nowrap items-center gap-3">
                <Image
                  alt={item.actionText}
                  className="size-[18px] max-w-none"
                  height={100}
                  src={item.icon}
                  width={32}
                />
                <div className="whitespace-nowrap">{item.actionText}</div>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <BaseSheet
        open={open}
        onOpenChange={setOpen}
        title={`设备${statusToUpdate?.actionText}`}
        contentClassName="pb-0"
      >
        <FormProvider {...formMethods}>
          <div className="flex h-full flex-col text-sm">
            <div className="grow overflow-y-auto px-4 pt-5">
              {statusToUpdate?.value === "STOCK_OUT" && (
                <div className="border-border flex flex-col gap-6 border-b pb-6">
                  <FormCombobox
                    control={control}
                    name="outboundType"
                    options={stockTxnOutboundTypeUiList.map((item) => ({
                      label: item.text,
                      value: item.value,
                    }))}
                    placeholder="请选择"
                    label="出库类型"
                    allowClear
                    placeholderClassName="text-sm"
                  />
                  <FormCombobox
                    control={control}
                    name="resellerId"
                    options={resellers.map((item) => ({
                      label: item.name,
                      value: item.id,
                    }))}
                    placeholder="请选择"
                    label="经销商"
                    searchAble
                    allowClear
                    placeholderClassName="text-sm"
                  />
                </div>
              )}

              <UploadableTextarea
                className="h-70"
                label="sn"
                onChange={(val) => {
                  setValue("snList", val);
                }}
                onError={(has: boolean) => {
                  setHasError(has);
                }}
                validate={(val) =>
                  /^[0-9A-Z]{16}$/.test(val) && !val.includes("=")
                }
                value={watch("snList")}
              />
            </div>

            <div className="border-border flex flex-none justify-end gap-4 border-t px-5 py-3">
              <Button
                className="rounded-lg"
                variant="default"
                disabled={hasError || !watch("snList").length}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  void handleSubmitSnList();
                  setOpen(false);
                }}
                size="sm"
              >
                <Check size={14} />
                确定
              </Button>
              <Button
                className="rounded-lg"
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setOpen(false);
                }}
                size="sm"
              >
                <X size={14} />
                取消
              </Button>
            </div>
          </div>
        </FormProvider>
      </BaseSheet>
      <BatchTable
        columns={updateStockStatusColumns}
        open={showProcess}
        onClose={() => {
          setShowProcess(false);
        }}
        execute={handleUpdateStatus}
        items={updateDtos}
        title={`设备${statusToUpdate?.actionText}`}
      />
    </>
  );
}

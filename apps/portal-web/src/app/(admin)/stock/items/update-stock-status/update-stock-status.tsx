"use client";

import { FormLabel } from "@repo/ui/form";
import { FormSelect } from "@repo/ui/forms";
import Image from "next/image";
import React, { useRef, useState } from "react";

import { useStockItem } from "@/app/(admin)/stock/items/use-stock-item";
import { BatchActionModal } from "@/components/batch-action-modal";
import { FormContainer, FormItem } from "@/components/edit-form";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UploadableTextarea } from "@/components/uploadable-textarea";
import { deviceStockStatusUiList } from "@/features/device";
import { stockTxnOutboundTypeUiList } from "@/features/stock";

import { updateStockStatusColumns } from "./update-stock-status.columns";
import { useUpdateStockStatus } from "./use-update-stock-status";

import type { UpdateStockStatusDto } from "./use-update-stock-status";

export function UpdateStockStatus() {
  const [open, setOpen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const modalRef = useRef<HTMLDialogElement>(null);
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
  } = useUpdateStockStatus();
  const { resellers } = useStockItem();
  return (
    <>
      <Drawer
        open={open}
        direction="right"
        shouldScaleBackground
        onClose={() => {
          setOpen(false);
        }}
      >
        <DrawerTrigger asChild>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button color="primary" size="sm">
                修改库存状态
              </Button>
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
        </DrawerTrigger>
        <DrawerContent className="left-auto right-0 top-0 mt-0 rounded-none">
          <div className="flex h-full w-96 flex-col bg-white p-4 text-[14px]">
            <div className="flex-none pb-4 font-medium">{`设备${statusToUpdate?.actionText}`}</div>
            <div className="grow space-y-3 overflow-y-scroll">
              {statusToUpdate?.value === "STOCK_OUT" && (
                <FormContainer className="lg:grid-cols-1">
                  <FormItem className="flex w-full flex-nowrap items-center gap-2">
                    <FormLabel
                      className="flex-none"
                      htmlFor="outboundType"
                      title="出库类型 :"
                    />
                    <FormSelect
                      className="w-full grow border-0 text-base"
                      control={control}
                      id="outboundType"
                      instanceId="outboundType"
                      name="outboundType"
                      options={stockTxnOutboundTypeUiList.map((item) => ({
                        label: item.text,
                        value: item.value,
                      }))}
                      placeholder="出库类型"
                      size="sm"
                    />
                  </FormItem>
                  <FormItem className="flex w-full flex-nowrap items-center gap-2">
                    <FormLabel
                      className="flex-none"
                      htmlFor="resellerId"
                      title="经销商 :"
                    />
                    <FormSelect
                      className="w-full grow border-0 text-base"
                      control={control}
                      id="resellerId"
                      instanceId="resellerId"
                      name="resellerId"
                      options={resellers.map((item) => ({
                        label: item.name,
                        value: item.id,
                      }))}
                      placeholder="经销商"
                      size="sm"
                    />
                  </FormItem>
                </FormContainer>
              )}

              <UploadableTextarea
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

            <div className="flex flex-none justify-end gap-4 text-[16px]">
              <Button
                color="primary"
                disabled={hasError || !watch("snList").length}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  void handleSubmitSnList();
                  setOpen(false);
                }}
                size="sm"
              >
                确定
              </Button>
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setOpen(false);
                }}
                size="sm"
              >
                取消
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
      <BatchActionModal<UpdateStockStatusDto>
        columns={updateStockStatusColumns}
        isOpen={showProcess}
        modalRef={modalRef}
        onClose={() => {
          setShowProcess(false);
        }}
        processItem={handleUpdateStatus}
        rawData={updateDtos}
        title={`设备${statusToUpdate?.actionText}`}
      />
    </>
  );
}

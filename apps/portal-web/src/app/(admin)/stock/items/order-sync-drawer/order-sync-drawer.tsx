"use client";

import { UploadIcon, Check, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { BatchActionModal } from "@/components/batch-action-modal";
import { ControlledSelect } from "@/components/forms/select";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { stockTxnOutboundTypeUiList } from "@/features/stock";

import { columns } from "./modal-table-columns";
import { type OrderData, useOrderSyncDrawer } from "./use-order-sync-drawer";

interface OrderSyncDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OrderSyncDrawer({ isOpen, onClose }: OrderSyncDrawerProps) {
  const [showModal, setShowModal] = useState(false);

  const {
    fileInputRef,
    parsedData,
    uploadError,
    handleFileChange,
    handleClickUpload,
    handleCancel,
    processItemLogic,
  } = useOrderSyncDrawer({
    isOpen,
    onClose,
  });

  const handleSubmit = () => {
    if (parsedData.length > 0) {
      setShowModal(true);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    onClose();
  };

  const selectOptions = stockTxnOutboundTypeUiList.map((item) => ({
    value: item.value,
    label: item.text,
  }));

  return (
    <>
      <Sheet
        open={isOpen}
        onOpenChange={() => {
          handleCancel();
        }}
      >
        <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[460px] rounded-none">
          <div className="flex h-full flex-col text-sm">
            <div className="flex-1">
              <SheetHeader className="border-border border-b !p-0 !py-4">
                <SheetTitle className="!text-foreground/80 pl-4">
                  零售数据同步
                </SheetTitle>
              </SheetHeader>
              <form className="flex flex-col gap-4 px-4 pt-5">
                <div className="flex flex-col gap-2">
                  <div className="text-foreground/60">类型</div>
                  <ControlledSelect
                    className="bg-muted"
                    isDisabled
                    name="type"
                    options={selectOptions}
                    value="RETAIL"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <div className="text-foreground/60">零售数据</div>
                  <div className="flex items-center gap-2">
                    <Button
                      className="rounded-lg"
                      variant="outline"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleClickUpload();
                      }}
                      size="sm"
                    >
                      <UploadIcon size={14} />
                      上传文件
                    </Button>
                    <input
                      accept=".xlsx, .xls"
                      hidden
                      onChange={handleFileChange}
                      ref={fileInputRef}
                      type="file"
                    />
                    <Link
                      className="text-primary hover:text-primary/80 text-sm underline"
                      href="/templates/关联订单号模板.xlsx"
                    >
                      点击下载Excel模板
                    </Link>
                  </div>
                  {parsedData.length > 0 && (
                    <div className="mt-2 text-sm">
                      <div className="text-foreground/60 ml-21 mt-1 text-xs">
                        已上传 {parsedData.length} 条数据
                      </div>
                    </div>
                  )}
                  {uploadError ? (
                    <div className="mt-2 text-sm">
                      <div className="text-error ml-[84px] font-medium">
                        {uploadError}
                      </div>
                    </div>
                  ) : null}
                </div>
              </form>
            </div>
            <div className="border-border flex items-center justify-end gap-4 border-t px-5 py-3">
              <Button
                className="rounded-lg"
                variant="default"
                disabled={parsedData.length === 0}
                onClick={handleSubmit}
                size="sm"
              >
                <Check size={14} />
                确定
              </Button>
              <Button
                className="rounded-lg"
                variant="outline"
                onClick={handleCancel}
                size="sm"
                type="button"
              >
                <X size={14} />
                取消
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <BatchActionModal<OrderData>
        columns={columns}
        isOpen={showModal}
        onClose={handleModalClose}
        processItem={processItemLogic}
        rawData={parsedData}
        title="零售数据同步"
      />
    </>
  );
}

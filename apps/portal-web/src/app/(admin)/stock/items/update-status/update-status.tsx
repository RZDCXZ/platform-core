"use client";

import { Check, SquarePen, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { BatchActionModal } from "@/components/batch-action-modal";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { UploadableTextarea } from "@/components/uploadable-textarea";
import { deviceStatusUiList } from "@/features/device";

import { updateStatusColumns } from "./update-status.columns";
import { useUpdateStatus } from "./use-update-status";

import type { UpdateStatusDto } from "./use-update-status";

export function UpdateStatus() {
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
  } = useUpdateStatus();
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="rounded-lg border" variant="ghost" size="sm">
            <SquarePen size={16} />
            修改销售状态
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {deviceStatusUiList.map((item) => (
            <DropdownMenuItem
              key={item.value}
              onSelect={(e) => {
                e.stopPropagation();
                setValue("snList", []);
                setStatusToUpdate(item);
                setOpen(true);
              }}
            >
              <div className="flex flex-nowrap items-center gap-3">
                <Image
                  alt={item.text}
                  className="size-[18px] max-w-none"
                  height={100}
                  src={item.icon}
                  width={32}
                />
                <div className="whitespace-nowrap">{item.text}</div>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Sheet
        open={open}
        onOpenChange={() => {
          setOpen(false);
        }}
      >
        <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[460px] rounded-none">
          <div className="flex h-full flex-col text-sm">
            <SheetHeader className="border-border border-b !p-0 !py-4">
              <SheetTitle className="!text-foreground/80 pl-4">
                {`修改销售状态: ${statusToUpdate?.text}`}
              </SheetTitle>
            </SheetHeader>
            <div className="grow overflow-y-auto px-4">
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
        </SheetContent>
      </Sheet>
      <BatchActionModal<UpdateStatusDto>
        columns={updateStatusColumns}
        isOpen={showProcess}
        onClose={() => {
          setShowProcess(false);
        }}
        processItem={handleUpdateStatus}
        rawData={updateDtos}
        title={`修改销售状态: ${statusToUpdate?.text}`}
      />
    </>
  );
}

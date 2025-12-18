"use client";

import { Check, SquarePen, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { BatchTable } from "@/components/batch-executor";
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
import { deviceStatusUiList } from "@/features/device";

import { updateStatusColumns } from "./update-status.columns";
import { useUpdateStatus } from "./use-update-status";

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
          <ResponsiveButton
            icon={SquarePen}
            label="修改销售状态"
            className="rounded-lg border"
            variant="ghost"
            size="sm"
          />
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

      <BaseSheet
        open={open}
        onOpenChange={setOpen}
        title={`修改销售状态: ${statusToUpdate?.text}`}
        contentClassName="pb-0"
      >
        <div className="flex h-full flex-col text-sm">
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
      </BaseSheet>
      <BatchTable
        columns={updateStatusColumns}
        open={showProcess}
        onClose={() => {
          setShowProcess(false);
        }}
        execute={handleUpdateStatus}
        items={updateDtos}
        title={`修改销售状态: ${statusToUpdate?.text}`}
      />
    </>
  );
}

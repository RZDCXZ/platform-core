"use client";

import Image from "next/image";
import React, { useRef, useState } from "react";

import { BatchActionModal } from "@/components/batch-action-modal";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UploadableTextarea } from "@/components/uploadable-textarea";
import { deviceStatusUiList } from "@/features/device";

import { updateStatusColumns } from "./update-status.columns";
import { useUpdateStatus } from "./use-update-status";

import type { UpdateStatusDto } from "./use-update-status";

export function UpdateStatus() {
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
  } = useUpdateStatus();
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
        </DrawerTrigger>
        <DrawerContent className="left-auto right-0 top-0 mt-0 rounded-none">
          <div className="flex h-full w-96 flex-col bg-white p-4 text-[14px]">
            <div className="flex-none font-medium">{`修改销售状态: ${statusToUpdate?.text}`}</div>
            <div className="grow overflow-y-scroll">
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
      <BatchActionModal<UpdateStatusDto>
        columns={updateStatusColumns}
        isOpen={showProcess}
        modalRef={modalRef}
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

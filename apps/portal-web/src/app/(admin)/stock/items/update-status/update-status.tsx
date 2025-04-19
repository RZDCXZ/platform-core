'use client';

import React, { useRef, useState } from 'react';

import { Button } from '@repo/ui/button';
import { Drawer } from '@repo/ui/drawer';
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
} from '@repo/ui/dropdown';
import Image from 'next/image';

import { BatchActionModal } from '@/components/batch-action-modal';
import { UploadableTextarea } from '@/components/uploadable-textarea';
import { deviceStatusUiList } from '@/features/device';

import { updateStatusColumns } from './update-status.columns';
import type { UpdateStatusDto } from './use-update-status';
import { useUpdateStatus } from './use-update-status';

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
        className="!w-fit"
        end
        onClickOverlay={() => {
          setOpen(false);
        }}
        open={open}
        side={
          <div className="flex flex-col h-full bg-white p-4 w-96 text-[14px] ">
            <div className="flex-none font-medium">{`修改销售状态: ${statusToUpdate?.text}`}</div>
            <div className="flex-grow overflow-y-scroll">
              <UploadableTextarea
                label="sn"
                onChange={(val) => {
                  setValue('snList', val);
                }}
                onError={(has: boolean) => {
                  setHasError(has);
                }}
                validate={(val) =>
                  /^[0-9A-Z]{16}$/.test(val) && !val.includes('=')
                }
                value={watch('snList')}
              />
            </div>

            <div className="flex justify-end gap-4 flex-none text-[16px]">
              <Button
                color="primary"
                disabled={hasError || !watch('snList').length}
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
        }
        sideClassName="z-[50]"
      >
        <Dropdown>
          <DropdownToggle color="primary" size="sm">
            修改销售状态
          </DropdownToggle>
          <DropdownMenu className="z-50">
            {deviceStatusUiList.map((item) => (
              <DropdownItem anchor={false} key={item.value}>
                <div
                  className="flex items-center gap-3 flex-nowrap !py-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    setValue('snList', []);
                    setStatusToUpdate(item);
                    setOpen(true);
                  }}
                >
                  <Image
                    alt={item.text}
                    className=" w-[18px] h-[18px] max-w-none"
                    height={100}
                    src={item.icon}
                    width={32}
                  />
                  <div className="whitespace-nowrap">{item.text}</div>
                </div>
              </DropdownItem>
            ))}
          </DropdownMenu>
        </Dropdown>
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

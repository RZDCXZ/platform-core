'use client';

import { useRef, useState } from 'react';

import { Button } from '@repo/ui/button';
import { Drawer } from '@repo/ui/drawer';
import { FormLabel } from '@repo/ui/form';
import { UploadIcon } from '@repo/ui/icons';
import { Select } from '@repo/ui/select';
import Link from 'next/link';

import { BatchActionModal } from '@/components/batch-action-modal';
import { FormItem } from '@/components/edit-form';
import { stockTxnOutboundTypeUiList } from '@/features/stock';

import { columns } from './modal-table-columns';
import { type OrderData, useOrderSyncDrawer } from './use-order-sync-drawer';

interface OrderSyncDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OrderSyncDrawer({ isOpen, onClose }: OrderSyncDrawerProps) {
  const modalRef = useRef<HTMLDialogElement>(null);
  const [showModal, setShowModal] = useState(false);

  const {
    fileInputRef,
    parsedData,
    uploadError,
    handleFileChange,
    handleClickUpload,
    handleCancel,
    processItemLogic,
  } = useOrderSyncDrawer({ isOpen, onClose });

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
      <Drawer
        className="z-10 !w-auto"
        end
        open={isOpen}
        side={
          <div className="h-full w-[380px] !bg-base-100 flex flex-col text-[14px]">
            <div className="flex-1">
              <div className="text-md font-bold px-6 py-4">零售数据同步</div>
              <form className="px-6 py-4">
                <FormItem>
                  <FormLabel className="flex !justify-start" title="类型：">
                    <Select
                      className="w-[280px] bg-[#F5F5F5]"
                      isDisabled
                      name="type"
                      options={selectOptions}
                      size="sm"
                      value="RETAIL"
                    />
                  </FormLabel>
                </FormItem>
                <FormItem>
                  <FormLabel
                    className="flex !justify-start !items-center gap-2"
                    title="零售数据："
                  >
                    <div className="flex items-center gap-2">
                      <Button
                        color="primary"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleClickUpload();
                        }}
                        size="sm"
                        startIcon={<UploadIcon size={14} />}
                      >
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
                        className="text-[12px] text-blue-500 hover:!text-blue-800"
                        href="/templates/关联订单号模板.xlsx"
                      >
                        下载文件模板
                      </Link>
                    </div>
                  </FormLabel>
                  {parsedData.length > 0 && (
                    <div className="text-sm mt-2">
                      <div className="text-black/50 text-xs mt-1 ml-[84px]">
                        已上传 {parsedData.length} 条数据
                      </div>
                    </div>
                  )}
                  {uploadError ? (
                    <div className="text-sm mt-2">
                      <div className="text-error font-medium ml-[84px]">
                        {uploadError}
                      </div>
                    </div>
                  ) : null}
                </FormItem>
              </form>
            </div>
            <div className="flex items-center justify-end gap-4 px-6 py-4 text-[16px]">
              <Button
                color="primary"
                disabled={parsedData.length === 0}
                onClick={handleSubmit}
                size="sm"
              >
                确定
              </Button>
              <Button onClick={handleCancel} size="sm" type="button">
                取消
              </Button>
            </div>
          </div>
        }
      />

      <BatchActionModal<OrderData>
        columns={columns}
        isOpen={showModal}
        modalRef={modalRef}
        onClose={handleModalClose}
        processItem={processItemLogic}
        rawData={parsedData}
        title="零售数据同步"
      />
    </>
  );
}

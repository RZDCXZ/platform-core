"use client";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { FileUpload } from "@repo/ui/file-upload";
import { Plus, Trash, X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";
import { Select } from "@repo/ui/select";

import { PermissionGuard } from "@/components/permission-guard";
import { erpSyncTemplateUiList, type SyncSource } from "@/features/erp-sync";
import { stringToSortingState } from "@/helpers/search";
import { routes } from "@/lib/route";

import { getErpSyncRecordColumns } from "./erp-sync-columns";
import { useErpSync } from "./use-erp-sync";

export function ErpSyncTable() {
  const {
    errorFile,
    errorMessage,
    fileUrl,
    modalRef,
    filePickerVisible,
    setFilePickerVisible,
    clearError,
    showModal,
    handleValidateFile,
    handleProcessFile,
    onSubmit,
    showDeleteErpSyncRecordConfirmation,
    erpSyncDeleteConfirmationRef,
    handleDeleteERPSync,
    erpSyncRecordToBeDelete,
    erpSyncRecords,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    syncTemplateOption,
    setSyncTemplateOption,
  } = useErpSync();
  const columns = getErpSyncRecordColumns({
    onDelete: showDeleteErpSyncRecordConfirmation,
  });

  const templateOptions = erpSyncTemplateUiList.map((option) => ({
    value: option.value,
    label: option.text,
  }));

  return (
    <>
      <Card>
        <CardBody>
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-3" />
            <PermissionGuard
              requiredPermissions={routes.apps.stock.erpSync.create.permissions}
            >
              <div className="inline-flex items-center gap-3">
                <Button
                  className="hidden md:flex"
                  color="primary"
                  onClick={showModal}
                  size="sm"
                >
                  <Plus size={16} />
                  <span>新增</span>
                </Button>
              </div>
            </PermissionGuard>
          </div>
          <ControlledDataTable
            columns={columns}
            data={erpSyncRecords}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
          />
        </CardBody>
      </Card>

      <Modal
        onClose={() => {
          setFilePickerVisible(false);
        }}
        ref={modalRef}
      >
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            shape="circle"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="-mt-2 !text-base">选择文件</ModalHeader>
        <ModalBody>
          {errorFile ? (
            <div className="text-error mb-2 flex items-center justify-center gap-2 text-sm">
              {errorFile.name}
              <Trash
                className="cursor-pointer"
                onClick={clearError}
                size={14}
              />
            </div>
          ) : null}
          {errorMessage ? (
            <div className="text-error mb-2 text-center text-sm">
              {errorMessage}
            </div>
          ) : null}
          <div>
            {filePickerVisible ? (
              <FileUpload
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                dir="portal/erp-sync"
                fileFilter={(file) => handleValidateFile(file)}
                maxFiles={1}
                mode="drag"
                multiple={false}
                onUploadDone={(files) => {
                  // eslint-disable-next-line no-console -- ss
                  console.log("files", files);
                  handleProcessFile(files);
                }}
              />
            ) : null}
            <div className="mx-auto -mt-2 mb-4 w-fit text-center text-base">
              表格模板:
              <Select
                className="border-none"
                onChange={(value) => {
                  if (typeof value === "string" || typeof value === "number") {
                    const selectedValue = value as SyncSource;
                    const selectedTemplate = erpSyncTemplateUiList.find(
                      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 这里目前就只有一个选项
                      (item) => item.value === selectedValue,
                    );
                    if (selectedTemplate) {
                      setSyncTemplateOption(selectedTemplate);
                    }
                  }
                }}
                options={templateOptions}
                size="sm"
                value={syncTemplateOption.value}
              />
            </div>
            <Button
              className="w-full"
              color="primary"
              disabled={!fileUrl}
              onClick={onSubmit}
              size="sm"
            >
              导入
            </Button>
          </div>
        </ModalBody>
      </Modal>

      <Modal backdrop ref={erpSyncDeleteConfirmationRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            shape="circle"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">确认删除</ModalHeader>
        <ModalBody>
          您即将删除 ERP 数据同步任务 <b>{erpSyncRecordToBeDelete?.filename}</b>
          。您确定要继续吗？
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button color="primary" onClick={handleDeleteERPSync} size="sm">
              删除
            </Button>
          </form>
        </ModalActions>
      </Modal>
    </>
  );
}

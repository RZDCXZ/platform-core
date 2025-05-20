"use client";

import { Plus, Trash } from "lucide-react";

import { ControlledDataTable } from "@/components/data-table";
import { FileUpload } from "@/components/file-upload";
import { ControlledSelect } from "@/components/forms/select";
import { PermissionGuard } from "@/components/permission-guard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
    filePickerVisible,
    setFilePickerVisible,
    clearError,
    showModal,
    handleValidateFile,
    handleProcessFile,
    onSubmit,
    showDeleteErpSyncRecordConfirmation,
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
        <CardContent>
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
        </CardContent>
      </Card>

      <Dialog open={filePickerVisible} onOpenChange={setFilePickerVisible}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>选择文件</DialogTitle>
          </DialogHeader>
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
              <ControlledSelect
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
                value={syncTemplateOption.value}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              className="w-full"
              color="primary"
              disabled={!fileUrl}
              onClick={onSubmit}
              size="sm"
            >
              导入
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!erpSyncRecordToBeDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您即将删除 ERP 数据同步任务{" "}
              <b>{erpSyncRecordToBeDelete?.filename}</b>
              。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showDeleteErpSyncRecordConfirmation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteERPSync}>
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

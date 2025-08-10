"use client";

import { Check, X, Download } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { FileUpload } from "@/components/file-upload";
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { stringToSortingState } from "@/helpers/search";

import { getLicenseRecordColumns } from "./lisence-columns";
import { LisenceTableToolbar } from "./lisence-toolbar";
import { useLisence } from "./use-lisence";

export function LisenceTable() {
  const {
    errorFile,
    errorMessage,
    fileUrl,
    filePickerVisible,
    setFilePickerVisible,
    clearError,
    handleValidateFile,
    handleProcessFile,
    onSubmit,
    handleDownloadTemplate,
    handleDownloadLog,
    showDeleteLicenseRecordConfirmation,
    handleDeleteLicenseRecord,
    licenseRecordToBeDelete,
    licenseRecords,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    canDelete,
    canDownload,
  } = useLisence();

  const columns = getLicenseRecordColumns({
    onDelete: showDeleteLicenseRecordConfirmation,
    handleDownloadLog,
    canDelete,
    canDownload,
  });

  return (
    <>
      <NakedCard className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={licenseRecords}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            tableScroll={false}
            showPagination={false}
            toolbarComponent={LisenceTableToolbar}
          />
        </div>
      </NakedCard>

      <Dialog open={filePickerVisible} onOpenChange={setFilePickerVisible}>
        <DialogContent className="p-0">
          <DialogHeader>
            <DialogTitle className="border-border text-foreground/80 border-b px-5 py-3 text-sm font-medium">
              选择文件
            </DialogTitle>
          </DialogHeader>

          <div className="px-5">
            <div className="mb-4 flex justify-start">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadTemplate}
                className="flex items-center gap-2 text-xs"
              >
                <Download className="size-4" />
                下载表格模板
              </Button>
            </div>

            {filePickerVisible ? (
              <FileUpload
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                uploadInputClassName="h-42"
                uploadItemClassName="border-border border-dashed border-2 h-42"
                dir="portal/license-import"
                fileFilter={(file) => handleValidateFile(file)}
                maxFiles={1}
                mode="drag"
                multiple={false}
                errorInfo={
                  errorFile || errorMessage
                    ? {
                        name: errorFile?.name || "",
                        message: errorMessage || "",
                      }
                    : null
                }
                onClearError={clearError}
                onUploadDone={(files) => {
                  handleProcessFile(files);
                }}
              />
            ) : null}
          </div>

          <DialogFooter className="border-border border-t px-5 py-3">
            <Button
              className="rounded-lg"
              color="primary"
              disabled={!fileUrl}
              onClick={onSubmit}
              size="sm"
            >
              <Check className="size-4" />
              导入
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!licenseRecordToBeDelete}>
        <AlertDialogContent className="gap-0 p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-border border-b px-5 py-4 text-sm font-medium">
              确认删除
            </AlertDialogTitle>
            <AlertDialogDescription className="border-border text-foreground h-25 border-b p-5">
              您即将删除入网许可导入任务{" "}
              <b>{licenseRecordToBeDelete?.filename}</b>
              。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3 px-5 py-3">
            <AlertDialogAction
              onClick={handleDeleteLicenseRecord}
              className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
            >
              <Check className="size-4" />
              确定
            </AlertDialogAction>
            <AlertDialogCancel
              onClick={() => {
                showDeleteLicenseRecordConfirmation();
              }}
              className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
            >
              <X className="size-4" />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

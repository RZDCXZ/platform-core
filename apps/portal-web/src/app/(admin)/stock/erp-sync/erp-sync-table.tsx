"use client";

import { Check, X } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { FileUpload } from "@/components/file-upload";
import { ControlledSelect } from "@/components/forms/select";
import { searchFormSelectClassNames } from "@/components/forms/select/class";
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
import { erpSyncTemplateUiList, type SyncSource } from "@/features/erp-sync";
import { stringToSortingState } from "@/helpers/search";

import { getErpSyncRecordColumns } from "./erp-sync-columns";
import { ErpSyncTableToolbar } from "./erp-sync-table-toolbar";
import { useErpSync } from "./use-erp-sync";

export function ErpSyncTable() {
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
      <NakedCard className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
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
            tableScroll={false}
            showPagination={false}
            toolbarComponent={ErpSyncTableToolbar}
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

          <div className="border-border mx-auto mt-2 flex w-full max-w-[342px] items-start gap-2 rounded-lg border px-3 py-[7px]">
            <label
              className="text-foreground/60 shrink-0 truncate text-xs leading-[18px]"
              htmlFor="template"
            >
              表格模板
            </label>
            <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />
            <div className="w-full">
              <ControlledSelect
                className="text-foreground/80 border-0"
                classNames={searchFormSelectClassNames}
                id="template"
                instanceId="template"
                name="template"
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
          <div className="px-5">
            {filePickerVisible ? (
              <FileUpload
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                uploadInputClassName="h-42"
                uploadItemClassName="border-border border-dashed border-2 h-42"
                dir="portal/erp-sync"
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
                  // eslint-disable-next-line no-console -- ss
                  console.log("files", files);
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

      <AlertDialog open={!!erpSyncRecordToBeDelete}>
        <AlertDialogContent className="gap-0 p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-border border-b px-5 py-4 text-sm font-medium">
              确认删除
            </AlertDialogTitle>
            <AlertDialogDescription className="border-border text-foreground h-25 border-b p-5">
              您即将删除 ERP 数据同步任务{" "}
              <b>{erpSyncRecordToBeDelete?.filename}</b>
              。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3 px-5 py-3">
            <AlertDialogAction
              onClick={handleDeleteERPSync}
              className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
            >
              <Check className="size-4" />
              确定
            </AlertDialogAction>
            <AlertDialogCancel
              onClick={() => {
                showDeleteErpSyncRecordConfirmation();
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

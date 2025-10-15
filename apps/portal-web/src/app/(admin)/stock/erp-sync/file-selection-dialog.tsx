"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check } from "lucide-react";
import { useState } from "react";
import { read, utils } from "xlsx";

import { FileUpload, type UploadFile } from "@/components/file-upload";
import { ControlledCombobox } from "@/components/forms/combobox";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  erpSyncTemplateUiList,
  type ErpSyncTemplateOption,
  type SyncSource,
} from "@/features/erp-sync";
import { useToast } from "@/hooks/use-toast";

import { createErpSyncRecordWithBaseInfo } from "./action";
import { useErpSync } from "./use-erp-sync";

interface FileSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FileSelectionDialog({
  open,
  onOpenChange,
}: FileSelectionDialogProps) {
  const toaster = useToast();
  const { partnerId } = useErpSync();
  const [fileUrl, setFileUrl] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [errorFile, setErrorFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [syncTemplateOption, setSyncTemplateOption] =
    useState<ErpSyncTemplateOption>(erpSyncTemplateUiList[0]);

  const validateExcelHeaders = async (file: File): Promise<boolean> => {
    try {
      const buffer = await file.arrayBuffer();
      const workbook = read(buffer, { type: "array" });

      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      const range = {
        s: { r: 0, c: 0 },
        e: {
          r: 0,
          c: worksheet["!ref"] ? utils.decode_range(worksheet["!ref"]).e.c : 0,
        },
      };
      const headers = utils.sheet_to_json(worksheet, {
        header: 1,
        range,
      })[0] as string[];

      const missingHeaders = syncTemplateOption.data.template.headers.filter(
        (required) => !headers.includes(required),
      );

      if (missingHeaders.length > 0) {
        setErrorMessage(
          `缺少"${missingHeaders.join("、")}"列，请检查表格后重新上传。`,
        );
        return false;
      }

      return true;
    } catch (err) {
      console.error("Excel 文件读取失败:", err);
      setErrorMessage("无法读取 Excel 文件内容");
      return false;
    }
  };

  const handleValidateFile = async (file: string | File): Promise<boolean> => {
    clearError();

    if (typeof file === "string") {
      return false;
    }

    if (!file.name.endsWith(".xlsx")) {
      setErrorFile(file);
      setErrorMessage("只支持 .xlsx 格式的文件");
      return false;
    }

    const isValidHeaders = await validateExcelHeaders(file);
    if (!isValidHeaders) {
      setErrorFile(file);
      return false;
    }

    return true;
  };

  const handleProcessFile = (files?: UploadFile[]) => {
    setFileUrl(files?.[0]?.url ?? "");
    setFileName(files?.[0]?.name ?? "");
  };

  const clearError = () => {
    setErrorFile(null);
    setErrorMessage("");
  };

  const handleSubmit = async () => {
    const response = await createErpSyncRecordWithBaseInfo({
      input: fileUrl,
      source: syncTemplateOption.value,
      partnerId,
      filename: fileName,
    });
    if (response.success) {
      toaster.success("ERP 数据同步任务创建成功");
      onOpenChange(false);
      resetForm();
    } else {
      toaster.error(response.message || "ERP 数据同步任务创建失败");
    }
  };

  const resetForm = () => {
    setFileUrl("");
    setFileName("");
    clearError();
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  const templateOptions = erpSyncTemplateUiList.map((option) => ({
    value: option.value,
    label: option.text,
  }));

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="p-0">
        <DialogHeader>
          <DialogTitle className="border-border text-foreground/80 border-b px-5 py-3 text-sm font-medium">
            选择文件
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="p-0">
          <div className="border-border mx-auto mt-2 flex h-8 w-full max-w-[342px] items-center gap-2 rounded-lg border pl-3">
            <label
              className="text-foreground/60 shrink-0 truncate text-xs leading-[18px]"
              htmlFor="template"
            >
              表格模板
            </label>
            <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />
            <div className="h-full w-full overflow-hidden">
              <ControlledCombobox
                classNames="text-foreground/80 border-0 shadow-none hover:bg-transparent pr-3! pl-0.5!"
                onChange={(value) => {
                  if (typeof value === "string" || typeof value === "number") {
                    const selectedValue = value as SyncSource;
                    const selectedTemplate = erpSyncTemplateUiList.find(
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
            {open ? (
              <FileUpload
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                uploadInputClassName="h-42"
                uploadItemClassName="border-border border-dashed border-2 h-42"
                dir={uploadPaths.erpSync.input()}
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
                  // console.log("files", files);
                  handleProcessFile(files);
                }}
              />
            ) : null}
          </div>
        </DialogBody>
        <DialogFooter className="border-border border-t px-5 py-3">
          <Button
            className="rounded-lg"
            color="primary"
            disabled={!fileUrl}
            onClick={handleSubmit}
            size="sm"
          >
            <Check className="size-4" />
            导入
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

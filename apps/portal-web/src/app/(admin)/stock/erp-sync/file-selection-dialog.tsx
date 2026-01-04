"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { useState } from "react";
import { read, utils } from "xlsx";

import { BaseDialog } from "@/components/dialog";
import { ControlledCombobox } from "@/components/forms/combobox";
import { Uploader } from "@/components/uploader";
import {
  FileTypeAlias,
  FileValidationResult,
} from "@/components/uploader/types";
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
  const [syncTemplateOption, setSyncTemplateOption] =
    useState<ErpSyncTemplateOption>(erpSyncTemplateUiList[0]);

  const validateExcelHeaders = async (
    file: File,
  ): Promise<FileValidationResult> => {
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
        return {
          valid: false,
          error: `缺少"${missingHeaders.join("、")}"列，请检查表格后重新上传。`,
        };
      }

      return { valid: true };
    } catch (err) {
      console.error("Excel 文件读取失败:", err);
      return { valid: false, error: "无法读取 Excel 文件内容" };
    }
  };

  const handleValidateFile = async (
    file: File,
  ): Promise<FileValidationResult> => {
    if (!file.name.endsWith(".xlsx")) {
      return {
        valid: false,
        error: "只支持 .xlsx 格式的文件",
      };
    }

    return await validateExcelHeaders(file);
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
    <BaseDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="选择文件"
      disabled={{
        confirm: !fileUrl,
      }}
      buttons={{
        showConfirm: true,
        confirmText: "导入",
        onConfirm: handleSubmit,
      }}
    >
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
      <div className="mt-4">
        {open ? (
          <Uploader
            accept={FileTypeAlias.EXCEL}
            upload={{
              uploadDir: uploadPaths.erpSync.input(),
            }}
            context={{
              validator: handleValidateFile,
              callbacks: {
                onSuccess: (result) => {
                  if (result.url) {
                    setFileUrl(result.url);
                    setFileName(result.name || "");
                  } else {
                    toaster.error("上传失败");
                  }
                },
              },
            }}
            layout={{
              selector: "drag-drop",
              selectorConfigs: {
                dragDrop: {
                  showFileList: true,
                },
              },
            }}
          />
        ) : null}
      </div>
    </BaseDialog>
  );
}

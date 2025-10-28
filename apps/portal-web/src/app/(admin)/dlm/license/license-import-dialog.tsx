"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, Download } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { read, utils } from "xlsx";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Uploader } from "@/components/uploader";
import { FileTypeAlias, FileValidationResult } from "@/components/uploader/types";
import { useToast } from "@/hooks/use-toast";

import { createLicenseImportRecordWithBaseInfo } from "./action";
import { useLicense } from "./use-license";

export function LicenseImportDialog() {
  const toaster = useToast();
  const router = useRouter();
  const {
    filePickerVisible,
    setFilePickerVisible,
    fileUrl,
    partnerId,
    fileName,
    setFileName,
    setFileUrl,
    setErrorMessage,
  } = useLicense();

  const onSubmit = async () => {
    const response = await createLicenseImportRecordWithBaseInfo({
      input: fileUrl,
      partnerId,
      filename: fileName,
    });
    if (response.success) {
      toaster.success("入网许可导入任务创建成功");
      setFilePickerVisible(false);
      router.refresh();
    } else {
      toaster.error(response.message || "入网许可导入任务创建失败");
    }
  };

  const validateExcelHeaders = async (
    file: File,
  ): Promise<FileValidationResult> => {
    try {
      const buffer = await file.arrayBuffer();
      const workbook = read(buffer, { type: "array" });

      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      // 获取所有数据
      const data = utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

      if (data.length === 0) {
        return {
          valid: false,
          error: "表格为空，请检查后重新上传。",
        };
      }

      const headers = data[0];
      const requiredHeaders = ["IMEI", "入网许可证号", "设备型号（model）"];

      // 检查表头
      const missingHeaders = requiredHeaders.filter(
        (required) => !headers.includes(required),
      );

      if (missingHeaders.length > 0) {
        setErrorMessage(
          `缺少"${missingHeaders.join("、")}"列，请检查表格后重新上传。`,
        );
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

  return (
    <Dialog open={filePickerVisible} onOpenChange={setFilePickerVisible}>
      <DialogContent className="p-0">
        <DialogHeader>
          <DialogTitle className="border-border text-foreground/80 border-b px-5 py-3 text-sm font-medium">
            选择文件
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="p-0">
          <div className="px-5">
            <div className="mb-4 flex justify-start">
              <Link
                className="border-border hover:bg-accent flex h-8 items-center gap-2 rounded-lg border px-2.5 text-xs"
                href="/templates/入网许可导入表格模版.xlsx"
                download="入网许可导入表格模版.xlsx"
              >
                <Download className="size-4" />
                下载表格模板
              </Link>
            </div>

            {filePickerVisible ? (
              <Uploader
                className="mt-4"
                accept={FileTypeAlias.EXCEL}
                upload={{
                  uploadDir: uploadPaths.licenseImport.input(),
                }}
                context={{
                  validator: handleValidateFile,
                  callbacks: {
                    onSuccess: (result) => {
                      setFileUrl(result.url || "");
                      setFileName(result.name || "");
                    }
                  }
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
        </DialogBody>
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
  );
}

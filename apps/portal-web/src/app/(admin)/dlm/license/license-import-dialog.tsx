"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { read, utils } from "xlsx";

import { FileUpload, UploadFile } from "@/components/file-upload";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

import { createLicenseImportRecordWithBaseInfo } from "./action";
import { useLicense } from "./use-license";

export function LicenseImportDialog() {
  const toaster = useToast();
  const router = useRouter();
  const {
    filePickerVisible,
    setFilePickerVisible,
    errorFile,
    errorMessage,
    clearError,
    fileUrl,
    partnerId,
    fileName,
    setFileName,
    setFileUrl,
    setErrorFile,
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

  const handleProcessFile = (files?: UploadFile[]) => {
    setFileUrl(files?.[0]?.url ?? "");
    setFileName(files?.[0]?.name ?? "");
  };

  const handleDownloadTemplate = () => {
    const link = document.createElement("a");
    link.href = "/templates/入网许可导入表格模版.xlsx";
    link.download = "入网许可导入表格模版.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const validateExcelHeaders = async (file: File): Promise<boolean> => {
    try {
      const buffer = await file.arrayBuffer();
      const workbook = read(buffer, { type: "array" });

      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      // 获取所有数据
      const data = utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

      if (data.length === 0) {
        setErrorMessage("表格为空，请检查后重新上传。");
        return false;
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
                dir={uploadPaths.portal.licenseImport}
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

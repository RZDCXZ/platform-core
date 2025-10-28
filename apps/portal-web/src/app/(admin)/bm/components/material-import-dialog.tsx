"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, Download } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { read, utils } from "xlsx";

import { useMaterial } from "@/app/(admin)/bm/context";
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
import {
  FileTypeAlias,
  FileValidationResult,
} from "@/components/uploader/types";
import { useToast } from "@/hooks/use-toast";

import { validateExcelFile } from "./material-import-validate";

export function MaterialImportDialog() {
  const toaster = useToast();
  const { importDialogOpen, setImportDialogOpen } = useMaterial();

  const [importFileUrl, setImportFileUrl] = useState("");
  const [importFileName, setImportFileName] = useState("");

  // Dialog 打开时重置状态
  useEffect(() => {
    if (importDialogOpen) {
      setImportFileUrl("");
      setImportFileName("");
    }
  }, [importDialogOpen]);

  const handleValidateFile = async (
    file: File,
  ): Promise<FileValidationResult> => {
    try {
      if (!file.name.endsWith(".xlsx")) {
        return {
          valid: false,
          error: "只支持 .xlsx 格式的文件",
        };
      }

      const buffer = await file.arrayBuffer();
      const workbook = read(buffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const data = utils.sheet_to_json(worksheet, {
        header: 1,
      }) as string[][];

      const validationError = validateExcelFile(data);
      if (validationError) {
        return {
          valid: false,
          error: validationError,
        };
      }

      return { valid: true };
    } catch (err) {
      console.error("Excel 文件读取失败:", err);
      return { valid: false, error: "无法读取 Excel 文件内容" };
    }
  };

  const onSubmit = () => {
    toaster.success("文件校验通过");
    setImportDialogOpen(false);
    // TODO: 调用 Server Action 执行实际的导入操作
    // eslint-disable-next-line no-console -- for debug
    console.log("importFileUrl", importFileUrl);
    // eslint-disable-next-line no-console -- for debug
    console.log("importFileName", importFileName);
  };

  return (
    <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
      <DialogContent className="p-0">
        <DialogHeader>
          <DialogTitle className="border-border text-foreground/80 border-b px-5 py-3 text-sm font-medium">
            选择文件
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="p-0">
          <div className="px-5">
            {/* 下载模板按钮 */}
            <div className="mb-4 flex justify-start">
              <Link
                className="border-border hover:bg-accent flex h-8 items-center gap-2 rounded-lg border px-2.5 text-xs"
                href="/templates/BOM导入模版.xlsx"
                download="BOM导入模版.xlsx"
              >
                <Download className="size-4" />
                下载表格模板
              </Link>
            </div>

            {/* 文件上传组件 */}
            {importDialogOpen ? (
              <Uploader
                className="mt-4"
                accept={FileTypeAlias.EXCEL}
                upload={{
                  uploadDir: uploadPaths.material.import(),
                }}
                context={{
                  validator: handleValidateFile,
                  callbacks: {
                    onSuccess: (result) => {
                      setImportFileUrl(result.url || "");
                      setImportFileName(result.name || "");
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
        </DialogBody>
        <DialogFooter className="border-border border-t px-5 py-3">
          <Button
            className="rounded-lg"
            color="primary"
            disabled={!importFileUrl}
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

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { read, utils } from "xlsx";

import type { SortingState } from "@/components/data-table";
import type { UploadFile } from "@/components/file-upload";
import { useAuthContext } from "@/contexts/auth";
import { type LicenseImportRecord } from "@/features/license-import-records";
import { generateQueryString, sortingStateToString } from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { downloadFile } from "@/lib/file";
import { checkPermission, permissions } from "@/lib/route";

import {
  createLicenseImportRecordWithBaseInfo,
  deleteLicenseImportRecordById,
} from "./action";

interface HookProps {
  licenseRecords: LicenseImportRecord[];
  partnerId: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  licenseRecords,
  partnerId,
  total,
  pageSize,
  sorting,
  pageIndex,
}: HookProps) => {
  const toaster = useToast();
  const router = useRouter();
  const [filePickerVisible, setFilePickerVisible] = useState(false);
  const [fileUrl, setFileUrl] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [errorFile, setErrorFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canDownload, setCanDownload] = useState<boolean>(false);
  const [licenseRecordToBeDelete, setLicenseRecordToBeDelete] =
    useState<LicenseImportRecord>();
  const {
    state: { user },
  } = useAuthContext();
  useEffect(() => {
    const deletePermission = checkPermission({
      requiredPermissions: [permissions.dlm.license.delete],
      userPermissions: user?.permissions || [],
    });
    setCanDelete(deletePermission);
    const editPermission = checkPermission({
      requiredPermissions: [permissions.dlm.license.download],
      userPermissions: user?.permissions || [],
    });
    setCanDownload(editPermission);
  }, [user?.permissions]);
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

  const handleProcessFile = (files?: UploadFile[]) => {
    setFileUrl(files?.[0]?.url ?? "");
    setFileName(files?.[0]?.name ?? "");
  };

  const showModal = () => {
    setFileUrl("");
    setFileName("");
    clearError();
    setFilePickerVisible(true);
  };

  const clearError = () => {
    setErrorFile(null);
    setErrorMessage("");
  };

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

  const handleDownloadTemplate = () => {
    const link = document.createElement("a");
    link.href = "/templates/入网许可导入表格模版.xlsx";
    link.download = "入网许可导入表格模版.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadLog = (log: string | undefined, createAt?: Date) => {
    if (log) {
      // 判断是否为 URL
      const isUrl = log.startsWith("http://") || log.startsWith("https://");

      if (isUrl) {
        // 如果是 URL，从 URL 中提取文件扩展名
        const url = new URL(log);
        const pathname = url.pathname;
        const extension = pathname.split(".").pop() || "xlsx";

        let fileName = `入网许可返回日志.${extension}`;
        if (createAt) {
          const date = createAt;
          const dateStr =
            date.getFullYear() +
            "-" +
            String(date.getMonth() + 1).padStart(2, "0") +
            "-" +
            String(date.getDate()).padStart(2, "0");
          fileName = `入网许可返回日志${dateStr}.${extension}`;
        }
        downloadFile(fileName, log);
      } else {
        // 如果不是 URL，作为文本内容下载
        let fileName = "入网许可返回日志.txt";
        if (createAt) {
          const date = createAt;
          const dateStr =
            date.getFullYear() +
            "-" +
            String(date.getMonth() + 1).padStart(2, "0") +
            "-" +
            String(date.getDate()).padStart(2, "0");
          fileName = `入网许可返回日志${dateStr}.txt`;
        }

        // 创建文本文件下载
        const blob = new Blob([log], { type: "text/plain;charset=utf-8" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      }
    } else {
      toaster.error("暂无结果");
    }
  };

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
    });
    router.push(`?${queryString}`);
  };

  const showDeleteLicenseRecordConfirmation = (
    id?: LicenseImportRecord["id"],
  ) => {
    if (id) {
      setLicenseRecordToBeDelete(
        licenseRecords.find(({ id: cId }) => cId === id),
      );
    } else {
      setLicenseRecordToBeDelete(undefined);
    }
  };

  const handleDeleteLicenseRecord = async () => {
    if (licenseRecordToBeDelete) {
      const response = await deleteLicenseImportRecordById(
        licenseRecordToBeDelete.id,
      );
      if (response.success) {
        showDeleteLicenseRecordConfirmation();
        toaster.success("入网许可记录删除成功");
        router.refresh();
      } else {
        toaster.error(response.message || "入网许可记录删除失败");
      }
    }
  };
  return {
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
    handleDownloadTemplate,
    showDeleteLicenseRecordConfirmation,
    handleDeleteLicenseRecord,
    licenseRecordToBeDelete,
    licenseRecords,
    handlePageChange,
    handleSortChange,
    total,
    pageSize,
    pageIndex,
    sorting,
    handleDownloadLog,
    canDelete,
    canDownload,
  };
};

const [useLisence, LisenceProvider] = createHookedContext(useHook);
export { useLisence, LisenceProvider };

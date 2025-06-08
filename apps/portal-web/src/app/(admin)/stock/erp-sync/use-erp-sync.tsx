"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { read, utils } from "xlsx";

import type { SortingState } from "@/components/data-table";
import type { UploadFile } from "@/components/file-upload";
import {
  erpSyncTemplateUiList,
  type ERPSyncRecord,
  type ErpSyncTemplateOption,
} from "@/features/erp-sync";
import { generateQueryString, sortingStateToString } from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import {
  createErpSyncRecordWithBaseInfo,
  deleteErpSyncRecordById,
} from "./action";

interface HookProps {
  erpSyncRecords: ERPSyncRecord[];
  partnerId: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  erpSyncRecords,
  partnerId,
  total,
  pageSize,
  sorting,
  pageIndex,
}: HookProps) => {
  const toaster = useToast();
  const router = useRouter();
  const modalRef = useRef<HTMLDialogElement>(null);
  const [filePickerVisible, setFilePickerVisible] = useState(false);
  const [fileUrl, setFileUrl] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [errorFile, setErrorFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [syncTemplateOption, setSyncTemplateOption] =
    useState<ErpSyncTemplateOption>(erpSyncTemplateUiList[0]);

  const [erpSyncRecordToBeDelete, setERPSyncRecordToBeDelete] =
    useState<ERPSyncRecord>();

  // 创建同步记录
  const validateExcelHeaders = async (file: File): Promise<boolean> => {
    try {
      const buffer = await file.arrayBuffer();
      const workbook = read(buffer, { type: "array" });

      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      // 只读取第一行（表头行）
      const range = {
        s: {
          r: 0,
          c: 0,
        },
        e: {
          r: 0,
          c: worksheet["!ref"] ? utils.decode_range(worksheet["!ref"]).e.c : 0,
        },
      };
      const headers = utils.sheet_to_json(worksheet, {
        header: 1,
        range, // 指定只读取第一行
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
      // eslint-disable-next-line no-console -- print error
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
    modalRef.current?.showModal();
    setFilePickerVisible(true);
  };

  const clearError = () => {
    setErrorFile(null);
    setErrorMessage("");
  };

  const onSubmit = async () => {
    const response = await createErpSyncRecordWithBaseInfo({
      input: fileUrl,
      source: syncTemplateOption.value,
      partnerId,
      filename: fileName,
    });
    if (response.success) {
      toaster.success("ERP 数据同步任务创建成功");
      modalRef.current?.close();
      setFilePickerVisible(false);
    } else {
      toaster.error(response.message || "ERP 数据同步任务创建失败");
    }
  };

  // 数据查询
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

  // 数据删除
  const showDeleteErpSyncRecordConfirmation = (id?: ERPSyncRecord["id"]) => {
    if (id) {
      setERPSyncRecordToBeDelete(
        erpSyncRecords.find(({ id: cId }) => cId === id),
      );
    } else {
      setERPSyncRecordToBeDelete(undefined);
    }
    setERPSyncRecordToBeDelete(
      erpSyncRecords.find(({ id: cId }) => cId === id),
    );
  };
  const handleDeleteERPSync = async () => {
    if (erpSyncRecordToBeDelete) {
      const response = await deleteErpSyncRecordById(
        erpSyncRecordToBeDelete.id,
      );
      if (response.success) {
        showDeleteErpSyncRecordConfirmation();
        toaster.success("ERP 数据同步任务删除成功");
      }
    }
  };

  return {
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
    handleDeleteERPSync,
    erpSyncRecordToBeDelete,
    erpSyncRecords,
    handlePageChange,
    handleSortChange,
    total,
    pageSize,
    pageIndex,
    sorting,
    syncTemplateOption,
    setSyncTemplateOption,
  };
};

const [useErpSync, ErpSyncProvider] = createHookedContext(useHook);
export { useErpSync, ErpSyncProvider };

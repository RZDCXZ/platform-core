"use client";

import { useState } from "react";

import {
  ListLicenseImportRecordQuery,
  type LicenseImportRecord,
} from "@/features/license-import-records";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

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
  const [filePickerVisible, setFilePickerVisible] = useState(false);
  const [fileUrl, setFileUrl] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [errorFile, setErrorFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [licenseRecordToBeDelete, setLicenseRecordToBeDelete] =
    useState<LicenseImportRecord>();

  const clearError = () => {
    setErrorFile(null);
    setErrorMessage("");
  };

  const { handlePageChange, handleSortChange } =
    useSearchList<ListLicenseImportRecordQuery>({
      defaultValues: {},
      pageSize,
      pageIndex,
      sorting,
    });

  const showDeleteLicenseRecordConfirmation = (data?: LicenseImportRecord) => {
    if (data?.id) {
      setLicenseRecordToBeDelete(
        licenseRecords.find(({ id: cId }) => cId === data.id),
      );
    } else {
      setLicenseRecordToBeDelete(undefined);
    }
  };

  return {
    errorFile,
    errorMessage,
    fileUrl,
    filePickerVisible,
    setFilePickerVisible,
    clearError,
    showDeleteLicenseRecordConfirmation,
    licenseRecordToBeDelete,
    licenseRecords,
    handlePageChange,
    handleSortChange,
    total,
    pageSize,
    pageIndex,
    sorting,
    partnerId,
    fileName,
    setFileUrl,
    setFileName,
    setErrorFile,
    setErrorMessage,
  };
};

const [useLicense, LicenseProvider] = createHookedContext(useHook);
export { LicenseProvider, useLicense };

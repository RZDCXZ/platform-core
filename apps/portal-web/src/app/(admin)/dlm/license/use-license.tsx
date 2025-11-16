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

  const { handlePageChange, handleSortChange } =
    useSearchList<ListLicenseImportRecordQuery>({
      defaultValues: {},
      pageSize,
      pageIndex,
      sorting,
    });

  return {
    filePickerVisible,
    setFilePickerVisible,
    licenseRecords,
    handlePageChange,
    handleSortChange,
    total,
    pageSize,
    pageIndex,
    sorting,
    partnerId,
  };
};

const [useLicense, LicenseProvider] = createHookedContext(useHook);
export { LicenseProvider, useLicense };

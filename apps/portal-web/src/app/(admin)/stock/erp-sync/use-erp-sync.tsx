"use client";

import { type ERPSyncRecord } from "@/features/erp-sync";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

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
  // 使用 useSearchList 统一管理分页和排序
  const searchList = useSearchList({
    defaultValues: {}, // 没有搜索字段，只管理分页和排序
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    erpSyncRecords,
    total,
    partnerId,
  };
};

const [useErpSync, ErpSyncProvider] = createHookedContext(useHook);
export { useErpSync, ErpSyncProvider };

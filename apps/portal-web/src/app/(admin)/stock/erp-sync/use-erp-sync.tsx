"use client";

import { useState } from "react";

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

  const [erpSyncRecordToBeDelete, setERPSyncRecordToBeDelete] =
    useState<ERPSyncRecord>();

  // 数据删除
  const showDeleteErpSyncRecordConfirmation = (id?: ERPSyncRecord["id"]) => {
    if (id) {
      setERPSyncRecordToBeDelete(
        erpSyncRecords.find(({ id: cId }) => cId === id),
      );
    } else {
      setERPSyncRecordToBeDelete(undefined);
    }
  };

  return {
    ...searchList,
    erpSyncRecords,
    total,
    partnerId,
    erpSyncRecordToBeDelete,
    showDeleteErpSyncRecordConfirmation,
  };
};

const [useErpSync, ErpSyncProvider] = createHookedContext(useHook);
export { useErpSync, ErpSyncProvider };

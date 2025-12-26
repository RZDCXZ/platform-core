"use client";

import { useMemo, useState } from "react";

import { type DgcGenRecord } from "@/features/dgc-gen-record";
import { Plan } from "@/features/plan";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchDgcGenRecordSchema,
  SearchDgcGenRecordSchemaType,
} from "./schema";

interface HookProp {
  dgcGenRecords: DgcGenRecord[];
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  plans: Plan[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  dgcGenRecords,
  plans,
}: HookProp) => {
  const [exportVisible, setExportVisible] = useState(false);
  const [exportData, setExportData] = useState<{
    id: string;
    createAt: string;
  } | null>(null);
  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchDgcGenRecordSchemaType>({
    defaultValues: {
      campaignId: "",
      createAt: {
        start: null,
        end: null,
      },
    },
    schema: searchDgcGenRecordSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const planOptions = useMemo(
    () =>
      plans.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [plans],
  );

  return {
    ...searchList,
    total,
    dgcGenRecords,
    exportVisible,
    setExportVisible,
    setExportData,
    exportData,
    planOptions,
  };
};

const [useDgcGenRecord, DgcGenRecordProvider] = createHookedContext(useHook);
export { DgcGenRecordProvider, useDgcGenRecord };

"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import type { MyInfo } from "@/features/auth";
import type { Namespace } from "@/features/namespace";
import type { User } from "@/features/user";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

interface HookProp {
  users: User[];
  namespaces: Namespace[];
  filterNs: string;
  myInfo: MyInfo;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  users,
  namespaces,
  filterNs,
  myInfo,
  total,
  pageSize,
  pageIndex,
  sorting,
}: HookProp) => {
  const searchParams = useSearchParams();

  const selectedNamespace = useMemo(
    () => namespaces.find(({ ns }) => ns === filterNs),
    [filterNs, namespaces],
  );

  // 使用 useSearchList hook 处理分页和排序
  const searchList = useSearchList({
    defaultValues: {
      ns: searchParams?.get("ns") || undefined,
      nsScope: searchParams?.get("nsScope") || undefined,
      showSub: searchParams?.get("showSub") || undefined,
    },
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    myInfo,
    users,
    namespaces,
    selectedNamespace,
    handlePageChange: searchList.handlePageChange,
    handleSortChange: searchList.handleSortChange,
    total,
    pageIndex: searchList.pageIndex,
    pageSize: searchList.pageSize,
    sorting: searchList.sorting,
  };
};

const [usePartnerProfile, PartnerProfileProvider] =
  createHookedContext(useHook);
export { PartnerProfileProvider, usePartnerProfile };

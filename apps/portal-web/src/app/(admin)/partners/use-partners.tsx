"use client";

import { useState } from "react";

import { type Partner } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

interface HookProp {
  partners: Partner[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  partners,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const [partnerToBeDelete, setPartnerToBeDelete] = useState<Partner>();

  const searchList = useSearchList({
    defaultValues: {},
    pageSize,
    pageIndex,
    sorting,
  });

  const showDeletePartnerConfirmation = (id?: Partner["id"]) => {
    if (id) {
      setPartnerToBeDelete(partners.find(({ id: cId }) => cId === id));
    } else {
      setPartnerToBeDelete(undefined);
    }
  };

  return {
    partners,
    handlePageChange: searchList.handlePageChange,
    handleSortChange: searchList.handleSortChange,
    total,
    pageIndex: searchList.pageIndex,
    pageSize: searchList.pageSize,
    sorting: searchList.sorting,
    partnerToBeDelete,
    setPartnerToBeDelete,
    showDeletePartnerConfirmation,
  };
};

const [usePartners, PartnersProvider] = createHookedContext(useHook);
export { usePartners, PartnersProvider };

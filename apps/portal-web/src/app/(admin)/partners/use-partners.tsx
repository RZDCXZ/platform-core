"use client";

import { useState } from "react";

import { type Partner } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import { deletePartnerById } from "./action";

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
  const toaster = useToast();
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

  const handleDeletePartner = async () => {
    if (partnerToBeDelete) {
      const response = await deletePartnerById(partnerToBeDelete.id);
      if (response.success) {
        setPartnerToBeDelete(undefined);
        toaster.success("合作伙伴删除成功");
        showDeletePartnerConfirmation();
      }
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
    showDeletePartnerConfirmation,
    handleDeletePartner,
  };
};

const [usePartners, PartnersProvider] = createHookedContext(useHook);
export { usePartners, PartnersProvider };

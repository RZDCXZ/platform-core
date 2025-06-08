"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { SortingState } from "@/components/data-table";
import { type Partner } from "@/features/partner";
import { generateQueryString, sortingStateToString } from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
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
  const router = useRouter();
  const [partnerToBeDelete, setPartnerToBeDelete] = useState<Partner>();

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
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    partnerToBeDelete,
    showDeletePartnerConfirmation,
    handleDeletePartner,
  };
};

const [usePartners, PartnersProvider] = createHookedContext(useHook);
export { usePartners, PartnersProvider };

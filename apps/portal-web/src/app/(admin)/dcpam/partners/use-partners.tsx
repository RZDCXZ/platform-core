"use client";

import { useState } from "react";

import { type Partner } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import type { SearchPartnerSchemaType } from "./schema";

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
  const [partnerDetail, setPartnerDetail] = useState<Partner | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const searchList = useSearchList<SearchPartnerSchemaType>({
    defaultValues: {
      name_like: "",
      fullName_like: "",
      loginNsKey: "",
      loginEmailDomain: "",
      contactName: "",
      contactNum: "",
    },
    pageSize,
    pageIndex,
    sorting,
  });
  const showPartnerDetail = (partner: Partner) => {
    setPartnerDetail(partner);
    setShowDetailDialog(true);
  };
  const hidePartnerDetail = () => {
    setPartnerDetail(null);
    setShowDetailDialog(false);
  };
  return {
    ...searchList,
    partners,
    total,
    partnerDetail,
    showPartnerDetail,
    hidePartnerDetail,
    showDetailDialog,
  };
};

const [usePartners, PartnersProvider] = createHookedContext(useHook);
export { usePartners, PartnersProvider };

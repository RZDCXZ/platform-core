"use client";

import { useState } from "react";

import type { Reseller } from "@/features/reseller";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchResellerSchema } from "./schema";

import type { SearchResellerSchemaType } from "./schema";

interface HookProp {
  resellers: Reseller[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  resellers,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const [resellerToBeDelete, setResellerToBeDelete] = useState<Reseller>();
  const [resellerDetail, setResellerDetail] = useState<Reseller | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  const searchList = useSearchList<SearchResellerSchemaType>({
    defaultValues: { name_like: "" },
    schema: searchResellerSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const showDeleteResellerConfirmation = (id?: Reseller["id"]) => {
    if (id) {
      setResellerToBeDelete(resellers.find(({ id: cId }) => cId === id));
    } else {
      setResellerToBeDelete(undefined);
    }
  };

  const showResellerDetail = (reseller: Reseller) => {
    setResellerDetail(reseller);
    setShowDetailDialog(true);
  };
  const hideResellerDetail = () => {
    setResellerDetail(null);
    setShowDetailDialog(false);
  };
  return {
    ...searchList,
    resellers,
    total,
    resellerToBeDelete,
    showDeleteResellerConfirmation,
    showResellerDetail,
    resellerDetail,
    showDetailDialog,
    hideResellerDetail,
  };
};

const [useReseller, ResellerProvider] = createHookedContext(useHook);
export { useReseller, ResellerProvider };

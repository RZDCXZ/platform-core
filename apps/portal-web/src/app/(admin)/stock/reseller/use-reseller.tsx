"use client";

import { useState } from "react";

import type { Reseller } from "@/features/reseller";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import { updateResellerById } from "./action";
import { searchResellerSchema } from "./schema";

import type { SearchResellerSchemaType } from "./schema";

interface HookProp {
  resellers: Reseller[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  bu: string;
}

const useHook = ({
  resellers,
  pageSize,
  pageIndex,
  sorting,
  total,
  bu,
}: HookProp) => {
  const toaster = useToast();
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

  const handleUpdateReseller = async (
    id: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      const response = await updateResellerById(id, {
        [columnId]: value,
      });
      if (response.success) {
        toaster.success("经销商更新成功");
      } else {
        toaster.error(response.message || "经销商更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };
  return {
    ...searchList,
    resellers,
    total,
    bu,
    resellerToBeDelete,
    showDeleteResellerConfirmation,
    showResellerDetail,
    resellerDetail,
    showDetailDialog,
    hideResellerDetail,
    handleUpdateReseller,
  };
};

const [useReseller, ResellerProvider] = createHookedContext(useHook);
export { useReseller, ResellerProvider };

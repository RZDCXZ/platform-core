"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import type { Reseller } from "@/features/reseller";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import { deleteResellerById } from "./action";
import { searchResellerSchema } from "./schema";

import type { SearchResellerSchemaType } from "./schema";
import type { SortingState } from "@repo/ui/data-table";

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
  const toaster = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [resellerToBeDelete, setResellerToBeDelete] = useState<Reseller>();
  const resellerDeleteConfirmationRef = useRef<HTMLDialogElement | null>(null);

  // 数据检索
  const {
    handleSubmit,
    setValue,
    watch,
    control: filterControl,
    reset,
  } = useForm<SearchResellerSchemaType>({
    resolver: zodResolver(searchResellerSchema),
    defaultValues: {
      name_like: "",
    },
  });

  useEffect(() => {
    parseAndSetFormValues<SearchResellerSchemaType>(
      searchParams,
      setValue,
      watch,
    );
  }, [searchParams, setValue, watch]);

  const handleSearch = handleSubmit((data) => {
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  });

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      ...watch(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...watch(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
    });
    router.push(`?${queryString}`);
  };

  const showDeleteResellerConfirmation = (id: Reseller["id"]) => {
    resellerDeleteConfirmationRef.current?.showModal();
    setResellerToBeDelete(resellers.find(({ id: cId }) => cId === id));
  };

  const handleDeleteReseller = async () => {
    if (resellerToBeDelete) {
      const response = await deleteResellerById(resellerToBeDelete.id);
      if (response.success) {
        setResellerToBeDelete(undefined);
        toaster.success("经销商删除成功");
      }
    }
  };

  return {
    resellers,
    reset,
    filterControl,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    resellerDeleteConfirmationRef,
    resellerToBeDelete,
    showDeleteResellerConfirmation,
    handleDeleteReseller,
  };
};

const [useReseller, ResellerProvider] = createHookedContext(useHook);
export { useReseller, ResellerProvider };

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { type Resource } from "@/features/resource/types";
import type { ResourceLabel } from "@/features/resource-label";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import { deleteResourceById } from "./action";
import { searchResourceSchema } from "./schema";

import type { SearchResourceSchemaType } from "./schema";
import type { SortingState } from "@repo/ui/data-table";

interface HookProp {
  resource: Resource[];
  labels: ResourceLabel[];
  partnerId: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  resource,
  labels,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [resourceToBeDelete, setResourceToBeDelete] = useState<Resource>();
  const resourceDeleteConfirmationRef = useRef<HTMLDialogElement | null>(null);

  // 资源检索
  const resourceLabelOptions = useMemo(
    () =>
      labels
        .filter((item) => item.id)

        .map((label) => ({
          label: label.name,
          value: label.id,
        })),
    [labels],
  );

  const {
    control: filterControl,
    handleSubmit,
    reset,
    getValues,
    setValue,
  } = useForm<SearchResourceSchemaType>({
    resolver: zodResolver(searchResourceSchema),
    defaultValues: {
      id: "",
      name: "",
      labelIds: [],
      contentTypeStart: "",
    },
  });

  useEffect(() => {
    parseAndSetFormValues<SearchResourceSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
  }, [searchParams, setValue, getValues]);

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
      ...getValues(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
    });
    router.push(`?${queryString}`);
  };
  // 资源删除
  const showDeleteResourceConfirmation = (id: Resource["id"]) => {
    resourceDeleteConfirmationRef.current?.showModal();
    setResourceToBeDelete(resource.find(({ id: cId }) => cId === id));
  };
  const handleDeleteResource = async () => {
    if (resourceToBeDelete) {
      const response = await deleteResourceById(resourceToBeDelete.id);
      if (response.success) {
        setResourceToBeDelete(undefined);
        toaster.success("资源删除成功");
      }
    }
  };

  return {
    reset,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    resourceLabelOptions,
    resource,
    filterControl,
    resourceDeleteConfirmationRef,
    resourceToBeDelete,
    showDeleteResourceConfirmation,
    handleDeleteResource,
  };
};

const [useResource, ResourceProvider] = createHookedContext(useHook);
export { useResource, ResourceProvider };

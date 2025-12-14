"use client";

import { useSearchParams } from "next/navigation";

import type { DeliveryRecord } from "@/features/push/delivery-record";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchDeliveryRecordSchema } from "./schema";

import type { SearchDeliveryRecordSchemaType } from "./schema";

interface HookProp {
  deliveryRecords: DeliveryRecord[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  deliveryRecords,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchParams = useSearchParams();
  const projectKey = searchParams.get("key") ?? "";

  const searchList = useSearchList<SearchDeliveryRecordSchemaType>({
    defaultValues: {
      key: projectKey,
      title_like: "",
      tags: "",
      status: [],
      createAt: {
        start: null,
        end: null,
      },
      sendAt: {
        start: null,
        end: null,
      },
      deliveredAt: {
        start: null,
        end: null,
      },
      readAt: {
        start: null,
        end: null,
      },
    },
    schema: searchDeliveryRecordSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    deliveryRecords,
    total,
    pageSize,
    pageIndex,
    sorting,
  };
};

const [useDeliveryRecord, DeliveryRecordProvider] =
  createHookedContext(useHook);
export { DeliveryRecordProvider, useDeliveryRecord };

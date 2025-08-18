"use client";

import type { DeliveryRecord } from "@/features/delivery-record";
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
  const searchList = useSearchList<SearchDeliveryRecordSchemaType>({
    defaultValues: {},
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
export { useDeliveryRecord, DeliveryRecordProvider };

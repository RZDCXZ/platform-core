"use client";

import { useMemo } from "react";

import { DeviceMfr, DeviceSeller } from "@/features";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchGicGenRecordSchema,
  SearchGicGenRecordSchemaType,
} from "./schema";
import { GicGenRecordWithExpandInfo } from "./types";

interface HookProp {
  gicGenRecords: GicGenRecordWithExpandInfo[];
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  mfrs: DeviceMfr[];
  sellers: DeviceSeller[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  gicGenRecords,
  mfrs,
  sellers,
}: HookProp) => {
  const searchList = useSearchList<SearchGicGenRecordSchemaType>({
    defaultValues: {
      generalCampaignId: "",
      week: "",
      deviceSellerId: "",
      deviceMfrId: "",
      createAt: {
        start: null,
        end: null,
      },
    },
    schema: searchGicGenRecordSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const mfrOptions = useMemo(
    () =>
      mfrs.map((item) => ({
        label: item.mfrName,
        value: item.id,
      })),
    [mfrs],
  );

  const sellerOptions = useMemo(
    () =>
      sellers.map((item) => ({
        label: item.sellerName,
        value: item.id,
      })),
    [sellers],
  );

  return {
    ...searchList,
    total,
    gicGenRecords,
    mfrOptions,
    sellerOptions,
  };
};

const [useGicGenRecord, GicGenRecordProvider] = createHookedContext(useHook);
export { GicGenRecordProvider, useGicGenRecord };


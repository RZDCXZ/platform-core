"use client";

import type { DeviceMfr } from "@/features/device-mfr";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchDeviceMfrSchema,
  type SearchDeviceMfrSchemaType,
} from "./schema";

interface HookProp {
  manufacturers: DeviceMfr[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  manufacturers,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchList = useSearchList<SearchDeviceMfrSchemaType>({
    defaultValues: {
      mfrName_like: "",
      mfrNo: "",
      id: "",
    },
    schema: searchDeviceMfrSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    manufacturers,
    total,
  };
};

const [useDeviceMfr, DeviceMfrProvider] = createHookedContext(useHook);
export { useDeviceMfr, DeviceMfrProvider };

"use client";

import type { DeviceSeller } from "@/features/device-seller/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchDeviceSellerSchema } from "./schema";

import type { SearchDeviceSellerSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  total: number;
  deviceSellers: DeviceSeller[];
}

const useHook = ({
  pageIndex,
  pageSize,
  total,
  deviceSellers = [],
}: HookProp) => {
  const searchList = useSearchList<SearchDeviceSellerSchemaType>({
    defaultValues: {
      id: "",
      sellerName_like: "",
      sellerNo: "",
    },
    schema: searchDeviceSellerSchema,
    pageSize,
    pageIndex,
  });

  return {
    ...searchList,
    pageIndex,
    pageSize,
    total,
    deviceSellers,
  };
};

const [useDeviceSellers, DeviceSellerProvider] = createHookedContext(useHook);
export { DeviceSellerProvider, useDeviceSellers };

"use client";

import { createColumnHelper } from "@/components/data-table";
import type { Store } from "@/features/partner";
import type { Reseller } from "@/features/reseller";
const columnHelper = createColumnHelper<Store>();
export const usePortalStoreListColumns = (resellers: Reseller[]) => {
  return [
    columnHelper.accessor("name", {
      header: "店铺名",
      maxSize: 480,
    }),
    columnHelper.accessor("reseller", {
      header: "经销商",
      size: 480,
      cell: ({ row }) => {
        const reseller = resellers.find(
          (item) => item.id === row.original.reseller,
        );
        return <div>{reseller?.name}</div>;
      },
    }),
    columnHelper.accessor("outboundType", {
      header: "销售类型",
      size: 120,
      cell: ({ row }) =>
        row.original.outboundType === "RETAIL" ? "零售" : "批发"
    }),

  ];
};

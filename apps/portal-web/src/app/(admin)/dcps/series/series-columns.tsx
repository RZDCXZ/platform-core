"use client";

import { Bird } from "lucide-react";
import Link from "next/link";

import { createColumnHelper } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import type { DeviceSeries } from "@/features/device";
import { routes } from "@/lib/route";

const columnHelper = createColumnHelper<DeviceSeries>();
export const getSeriesColumns = () => [
  columnHelper.accessor("seriesName", {
    header: "设备系列名称",
  }),
  columnHelper.accessor("id", {
    header: "系列 ID",
  }),
  columnHelper.accessor("seriesNo", {
    header: "系列编号",
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => <SeriesTableTaction id={row.original.id} />,
  }),
];

function SeriesTableTaction({ id }: { id: string }) {
  return (
    <div className="inline-flex w-fit">
      <PermissionGuard
        requiredPermissions={routes.apps.dcps.series.show.permission}
      >
        <Link
          aria-label="Show series link"
          href={routes.apps.dcps.series.character.view.path(id)}
        >
          <Bird />
        </Link>
      </PermissionGuard>
    </div>
  );
}

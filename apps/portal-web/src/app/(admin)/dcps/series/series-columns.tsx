"use client";

import { Button } from "@repo/ui/button";
import { createColumnHelper } from "@repo/ui/data-table";
import { Smile } from "@repo/ui/icons";
import { Tooltip } from "@repo/ui/tooltip";
import Link from "next/link";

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
    cell: ({ row }) => {
      return <SeriesTableTaction id={row.original.id} />;
    },
  }),
];

function SeriesTableTaction({ id }: { id: string }) {
  return (
    <div className="inline-flex w-fit">
      <PermissionGuard
        requiredPermissions={[routes.apps.dcps.series.show.permission]}
      >
        <Link
          aria-label="Show series link"
          href={routes.apps.dcps.series.character.view.path(id)}
        >
          <Tooltip
            color="secondary"
            dataTheme="light"
            message="角色"
            position="top"
          >
            <Button
              aria-label="Show role"
              color="ghost"
              shape="square"
              size="sm"
            >
              <Smile className="text-base-content/70" size={16} />
            </Button>
          </Tooltip>
        </Link>
      </PermissionGuard>
    </div>
  );
}

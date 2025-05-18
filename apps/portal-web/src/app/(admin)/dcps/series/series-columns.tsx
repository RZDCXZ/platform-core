"use client";

import { Smile } from "@repo/ui/icons";
import Link from "next/link";

import { createColumnHelper } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
        requiredPermissions={[routes.apps.dcps.series.show.permission]}
      >
        <Link
          aria-label="Show series link"
          href={routes.apps.dcps.series.character.view.path(id)}
        >
          <Tooltip>
            <TooltipTrigger>
              <Button aria-label="Show role" color="ghost" size="sm">
                <Smile className="text-base-content/70" size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>角色</p>
            </TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>
    </div>
  );
}

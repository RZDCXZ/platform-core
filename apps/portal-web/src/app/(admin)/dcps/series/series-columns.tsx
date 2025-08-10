"use client";

import { Bird } from "lucide-react";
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
    meta: {
      fixed: "left",
    },
  }),
  columnHelper.accessor("id", {
    header: "系列 ID",
    size: 216,
  }),
  columnHelper.accessor("seriesNo", {
    header: "系列编号",
    size: 88,
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    size: 64,
    meta: {
      fixed: "right",
    },
    cell: ({ row }) => <SeriesTableAction id={row.original.id} />,
  }),
];

function SeriesTableAction({ id }: { id: string }) {
  return (
    <div className="inline-flex w-fit">
      <PermissionGuard
        requiredPermissions={routes.apps.dcps.series.show.permission}
      >
        <Link
          aria-label="Show series link"
          href={routes.apps.dcps.series.character.view.path(id)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show role"
                variant="ghost"
                size="sm"
                className="!h-4 !p-0"
              >
                <Bird className="aspect-square shrink-0" size={16} />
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

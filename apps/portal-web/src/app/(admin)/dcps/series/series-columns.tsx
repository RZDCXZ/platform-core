"use client";

import { Bird, Eye } from "lucide-react";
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
export const getSeriesColumns = (
  {
    onShowDetail,
  }: {
    onShowDetail: (deviceSeries: DeviceSeries) => void;
  }
) => [
  columnHelper.accessor("seriesName", {
    header: "设备系列名称",
    meta: {
      fixed: "left",
    },
  }),

  columnHelper.accessor("seriesNo", {
    header: "系列编号",
    size: 88,
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    size: 76,
    meta: {
      fixed: "right",
    },
    cell: ({ row }) => (
      <SeriesTableAction
        id={row.original.id}
        deviceSeries={row.original}
        onShowDetail={onShowDetail}
      />
    ),
  }),
];

function SeriesTableAction(
  {
    id,
    deviceSeries,
    onShowDetail,
  }: {
    id: string;
    deviceSeries: DeviceSeries;
    onShowDetail: (deviceSeries: DeviceSeries) => void;
  }
) {
  return (
    <div className="inline-flex w-fit space-x-3">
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
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Show DeviceSeries"
              variant="ghost"
              size="sm"
              className="!h-4 !p-0"
              onClick={(event) => {
                event.stopPropagation();
                onShowDetail(deviceSeries);
              }}
            >
              <Eye className="text-base-content/70" size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>详细信息</TooltipContent>
        </Tooltip>
      </PermissionGuard>
    </div>
  );
}

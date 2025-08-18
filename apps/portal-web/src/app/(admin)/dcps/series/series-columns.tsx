"use client";

import { Bird, Eye } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import type { DeviceSeries } from "@/features/device";
import { routes } from "@/lib/route";

import { useSeries } from "./use-series";

const columnHelper = createColumnHelper<DeviceSeries>();
export const useSeriesColumns = () => {
  const { showDeviceSeriesDetail } = useSeries();

  return [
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
      cell: ({ row }) => {
        const actions: TableAction<DeviceSeries>[] = [
          {
            type: "link",
            label: "角色",
            icon: Bird,
            permissions: routes.apps.dcps.series.show.permission,
            href: routes.apps.dcps.series.character.view.path(row.original.id),
          },

          {
            type: "button",
            label: "详细信息",
            icon: Eye,
            permissions: routes.apps.dcps.series.show.permission,
            handler: showDeviceSeriesDetail,
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

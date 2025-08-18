"use client";

import { Eye } from "lucide-react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { Switch } from "@/components/ui/switch";
import { DeviceSeriesWithResourcePolicy } from "@/features/device-series";
import { usePermission } from "@/hooks/use-permission";
import { permissions, routes } from "@/lib/route";

import { useSeries } from "./use-series";

const columnHelper = createColumnHelper<DeviceSeriesWithResourcePolicy>();

export const useSeriesColumns = () => {
  const { showDeviceSeriesDetail, showResourcePolicyOperation } = useSeries();
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dcpam.edit],
  });

  return [
    columnHelper.accessor("seriesName", {
      header: "设备系列名称",
      meta: {
        fixed: "left",
      },
    }),
    columnHelper.accessor("seriesNo", {
      header: "系列编号",
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      size: 64,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<DeviceSeriesWithResourcePolicy>[] = [
          {
            type: "button",
            label: "详细信息",
            icon: Eye,
            permissions: routes.apps.dcpam.partner.series.view.permission,
            handler: showDeviceSeriesDetail,
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
    columnHelper.accessor("resourcePolicy", {
      header: "上架",
      size: 120,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.resourcePolicy}
          onCheckedChange={() => {
            showResourcePolicyOperation(row.original);
          }}
          disabled={!canEdit}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
  ];
};

"use client";

import { Eye } from "lucide-react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { Switch } from "@/components/ui/switch";
import { DeviceSeriesWithResourcePolicy } from "@/features/device-series";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import {
  createResourcePolicyAction,
  deleteResourcePolicyAction,
} from "./action";
import { useSeries } from "./use-series";

const columnHelper = createColumnHelper<DeviceSeriesWithResourcePolicy>();

export const useSeriesColumns = () => {
  const { showDeviceSeriesDetail, partnerId, scope } = useSeries();
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dcpam.edit],
  });
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleShelf = async (deviceSeries: DeviceSeriesWithResourcePolicy) => {
    const isListed = !!deviceSeries.resourcePolicy;
    const operationName = isListed ? "下架" : "上架";
    const description = isListed
      ? `确认将 ${deviceSeries.seriesName} 这个设备系列从企业 ${scope} 下架吗?`
      : `确认将 ${deviceSeries.seriesName} 这个设备系列上架至企业 ${scope} 吗?`;

    await confirm({
      title: `设备系列${operationName}确认`,
      description,
      onConfirm: async () => {
        try {
          if (isListed) {
            await deleteResourcePolicyAction(deviceSeries, partnerId);
          } else {
            await createResourcePolicyAction(deviceSeries, partnerId);
          }
          toaster.success(`${operationName}成功`);
        } catch (error) {
          toaster.error(`${operationName}失败，请重试`);
        }
      },
    });
  };

  return [
    columnHelper.accessor("seriesName", {
      header: "设备系列名称",
      maxSize: 480,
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
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<DeviceSeriesWithResourcePolicy>[] = [
          {
            type: "button",
            label: "查看",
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
      meta: {
        fixed: "right",
        tooltip: "上架后，该企业在portal中能够访问该设备系列",
      },
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.resourcePolicy}
          onCheckedChange={() => {
            if (canEdit) {
              handleShelf(row.original);
            }
          }}
          disabled={!canEdit}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
  ];
};

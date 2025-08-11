import { Eye } from "lucide-react";

import { createColumnHelper } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DeviceSeries, DeviceSeriesWithResourcePolicy } from "@/features/device-series";
import { routes } from "@/lib/route";

const columnHelper = createColumnHelper<DeviceSeriesWithResourcePolicy>();
interface SeriesColumnsProps {
  onSetPolicy?: (deviceSeries: DeviceSeriesWithResourcePolicy) => void;
  isDisabled?: boolean;
  onShowDetail: (deviceSeries: DeviceSeries) => void;
}

export const getDeviceSeriesColumns = ({
  onSetPolicy,
  isDisabled,
  onShowDetail,
}: SeriesColumnsProps) => [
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
    cell: ({ row }) => (
      <DeviceSeriesTableAction
        deviceSeries={row.original}
        onShowDetail={onShowDetail}
      />
    ),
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
          onSetPolicy?.(row.original);
        }}
        disabled={isDisabled}
        className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
      />
    ),
  }),
];

function DeviceSeriesTableAction({
  deviceSeries,
  onShowDetail,
}: {

  deviceSeries: DeviceSeries;
  onShowDetail: (deviceSeries: DeviceSeries) => void;
}) {
  return (
    <div className="inline-flex w-fit space-x-3">
      <PermissionGuard
        requiredPermissions={routes.apps.dcpam.partner.series.view.permission}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Show deviceSeries"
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

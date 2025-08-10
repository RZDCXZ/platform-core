import { createColumnHelper } from "@/components/data-table";
import { Switch } from "@/components/ui/switch";
import { DeviceSeriesWithResourcePolicy } from "@/features/device-series";

const columnHelper = createColumnHelper<DeviceSeriesWithResourcePolicy>();
interface SeriesColumnsProps {
  onSetPolicy?: (deviceSeries: DeviceSeriesWithResourcePolicy) => void;
  isDisabled?: boolean;
}

export const getDeviceSeriesColumns = ({
  onSetPolicy,
  isDisabled,
}: SeriesColumnsProps) => [
  columnHelper.accessor("seriesName", {
    header: "系列名称",
    meta: {
      fixed: "left",
    },
  }),
  columnHelper.accessor("seriesNo", {
    header: "系列编号",
    meta: {
      fixed: "left",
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
          onSetPolicy?.(row.original);
        }}
        disabled={isDisabled}
        className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
      />
    ),
  }),
];

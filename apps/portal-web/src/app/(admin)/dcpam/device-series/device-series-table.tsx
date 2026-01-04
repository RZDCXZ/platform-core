"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useDeviceSeriesColumns } from "./device-series-columns";
import { DeviceSeriesTableToolbar } from "./device-series-table-toolbar";
import { useDeviceSeries } from "./use-device-series";

export function DeviceSeriesTable() {
  const {
    deviceSeries,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = useDeviceSeries();

  const columns = useDeviceSeriesColumns();
  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dcpam.deviceSeries.edit],
  });
  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={deviceSeries}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              showPagination={false}
              toolbarComponent={DeviceSeriesTableToolbar}
              context={{ disableEdit: !canEdit }}
            />
          </div>
        </CardContent>
      </Card>
    </>
  );
}

import { type Table } from "@tanstack/react-table";
import dayjs from "dayjs";
import { Download, LucideFileSymlink } from "lucide-react";
import { useState } from "react";

import { listStockItem } from "@/app/(admin)/stock/action";
import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { ExportModal } from "@/components/xlsx-export-modal";
import { type Device, type ListDeviceQuery } from "@/features/device";
import { permissions, routes } from "@/lib/route";

import { toQuery } from "./helper";
import { OrderSyncDrawer } from "./order-sync-drawer/order-sync-drawer";
import { useStockItemColumns } from "./stock-item-columns";
import { UpdateStatus } from "./update-status/update-status";
import { UpdateStockStatus } from "./update-stock-status/update-stock-status";
import { useStockItem } from "./use-stock-item";

interface StockItemToolbarProps {
  table?: Table<Device>;
  pagination?: React.ReactNode;
}
export function StockItemTableToolbar({ pagination }: StockItemToolbarProps) {
  const [orderSyncDrawerVisible, setOrderSyncDrawerVisible] = useState(false);
  const [exportVisible, setExportVisible] = useState(false);

  const { sorting, filterForm, series, total, sellers, mfrs } = useStockItem();
  const { watch } = filterForm;

  const stockItemColumns = useStockItemColumns();

  // 数据导出查询
  const handleFetchForExport = async (query: ListDeviceQuery) => {
    //跟page一样如果没有设备系列说明没有权限访问任何设备
    if (!series || series.length === 0) {
      return { result: [], total: 0 };
    }
    const res = await listStockItem(query);
    return res.data;
  };
  return (
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <div className="flex items-center justify-start">
        <PermissionGuard
          requiredPermissions={routes.apps.stock.items.permissions}
        >
          <div className="inline-flex items-center gap-3">
            <OrderSyncDrawer
              isOpen={orderSyncDrawerVisible}
              onClose={() => {
                setOrderSyncDrawerVisible(false);
              }}
            />
            <PermissionGuard
              requiredPermissions={[permissions.stock.orderSync]}
            >
              <ResponsiveButton
                icon={LucideFileSymlink}
                label="关联订单号"
                className="rounded-lg border"
                variant="ghost"
                onClick={() => {
                  setOrderSyncDrawerVisible(true);
                }}
                size="sm"
              />
            </PermissionGuard>
            <PermissionGuard
              requiredPermissions={[permissions.stock.updateStatus]}
            >
              <UpdateStatus />
            </PermissionGuard>
            <PermissionGuard
              requiredPermissions={[permissions.stock.updateStockStatus]}
            >
              <UpdateStockStatus />
            </PermissionGuard>
            {exportVisible ? (
              <ExportModal
                api={handleFetchForExport}
                args={toQuery(
                  {
                    ...watch(),
                    sorting,
                  },
                  series,
                  sellers,
                  mfrs,
                )}
                columns={stockItemColumns}
                filename={`库存明细${dayjs().format("YYYY-MM-DD")}.xlsx`}
                onClose={() => {
                  setExportVisible(false);
                }}
                title="库存明细导出"
              />
            ) : null}
            <ResponsiveButton
              icon={Download}
              label="导出"
              className="rounded-lg"
              color="ghost"
              onClick={() => {
                setExportVisible(true);
              }}
              size="sm"
              disabled={total === 0}
            />
          </div>
        </PermissionGuard>
      </div>
      {pagination}
    </div>
  );
}

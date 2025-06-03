"use client";

import { LucideFileSymlink, Upload } from "lucide-react";

import { ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ExportModal } from "@/components/xlsx-export-modal";
import dayjs from "@/dayjs-config";
import { stringToSortingState } from "@/helpers/search";
import { permissions, routes } from "@/lib/route";

import { toQuery } from "./helper";
import { OrderSyncDrawer } from "./order-sync-drawer/order-sync-drawer";
import { stockItemColumns } from "./stock-item-columns";
import { UpdateStatus } from "./update-status/update-status";
import { UpdateStockStatus } from "./update-stock-status/update-stock-status";
import { useStockItem } from "./use-stock-item";

function StockItemTable() {
  const {
    devices,
    exportVisible,
    setExportVisible,
    orderSyncDrawerVisible,
    setOrderSyncDrawerVisible,
    handlePageChange,
    handleSortChange,
    total,
    pageSize,
    pageIndex,
    sorting,
    handleFetchForExport,
    watch,
    series,
  } = useStockItem();

  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-start border-b pb-4">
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
                <Button
                  className="hidden rounded-lg border md:flex"
                  variant="ghost"
                  onClick={() => {
                    setOrderSyncDrawerVisible(true);
                  }}
                  size="sm"
                >
                  <LucideFileSymlink size={16} />
                  关联订单号
                </Button>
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
                  )}
                  columns={stockItemColumns}
                  filename={`库存明细${dayjs().format("YYYY-MM-DD")}.xlsx`}
                  onClose={() => {
                    setExportVisible(false);
                  }}
                  title="库存明细导出"
                />
              ) : null}
              <Button
                className="rounded-lg"
                color="ghost"
                onClick={() => {
                  setExportVisible(true);
                }}
                size="sm"
              >
                <Upload size={20} />
                导出
              </Button>
            </div>
          </PermissionGuard>
        </div>
        <ControlledDataTable
          columns={stockItemColumns}
          data={devices}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
        />
      </CardContent>
    </Card>
  );
}

export { StockItemTable };

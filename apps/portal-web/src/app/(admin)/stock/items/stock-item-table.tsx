"use client";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { Download } from "@repo/ui/icons";

import { PermissionGuard } from "@/components/permission-guard";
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
      <CardBody>
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-3" />
          <PermissionGuard
            requiredPermissions={routes.apps.stock.items.permissions}
          >
            <div className="inline-flex items-center gap-2">
              <Button
                color="ghost"
                onClick={() => {
                  setExportVisible(true);
                }}
                shape="circle"
                size="sm"
              >
                <Download size={20} />
              </Button>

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
                  className="hidden md:flex"
                  color="primary"
                  onClick={() => {
                    setOrderSyncDrawerVisible(true);
                  }}
                  size="sm"
                >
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
      </CardBody>
    </Card>
  );
}

export { StockItemTable };

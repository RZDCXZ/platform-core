"use client";

import dayjs from "dayjs";
import { useSearchParams } from "next/navigation";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { ExportModal } from "@/components/xlsx-export-modal";
import { listDeviceGiftCards } from "@/features/device-gift-card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { CreateDeviceGiftCardDialog } from "./create-device-gift-card-dialog";
import { useDeviceGiftCardColumns } from "./device-gift-card-columns";
import { DeviceGiftCardDetailDialog } from "./device-gift-card-detail-dialog";
import { DeviceGiftCardTableToolbar } from "./device-gift-card-table-toolbar";
import { toQuery } from "./helper";
import { RedeemDeviceGiftCardDialog } from "./redeem-device-gift-card-dialog";
import { useDeviceGiftCard } from "./use-device-gift-card";

export function DeviceGiftCardTable() {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.rcm.deviceGiftCard.edit],
  });

  const {
    deviceGiftCards,
    handlePageChange,
    pageIndex,
    pageSize,
    sorting,
    handleSortChange,
    total,
    hideDeviceGiftCardDetail,
    showDetailDialog,
    deviceGiftCard,
    showExportDialog,
    setShowExportDialog,
  } = useDeviceGiftCard();

  const columns = useDeviceGiftCardColumns();
  const searchParams = useSearchParams();

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={columns}
          data={deviceGiftCards}
          onPageChange={handlePageChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          onSortChange={handleSortChange}
          tableScroll={false}
          total={total}
          context={{ disableEdit: !canEdit }}
          showPagination={false}
          toolbarComponent={DeviceGiftCardTableToolbar}
        />
      </TableCard>
      <DeviceGiftCardDetailDialog
        deviceGiftCard={deviceGiftCard}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideDeviceGiftCardDetail();
          }
        }}
      />
      <CreateDeviceGiftCardDialog />
      <RedeemDeviceGiftCardDialog />
      {showExportDialog && (
        <ExportModal
          api={listDeviceGiftCards}
          args={toQuery(
            Object.fromEntries(
              searchParams?.entries() || [],
            ) as SearchParamsType,
          )}
          columns={columns}
          filename={`设备礼品卡${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => setShowExportDialog(false)}
          title="设备礼品卡导出"
        />
      )}
    </>
  );
}

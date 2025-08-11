"use client";

import { getDeviceSeriesColumns } from "@/app/(admin)/dcpam/partners/[id]/series/series-columns.tsx";
import { useSeries } from "@/app/(admin)/dcpam/partners/[id]/series/use-series.tsx";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { BatchShelfDialog } from "./batch-shelf-dialog";
import { DeviceSeriesDetailDialog } from "./series-detail-dialog";
import { CharacterToolbar } from "./series-toolbar";
import { ShelfDialog } from "./shelf-dialog";

function SeriesTable() {
  const {
    deviceSeries,
    showResourcePolicyOperation,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    showShelfDialog,
    showBatchShelfDialog,
    showDeviceSeriesDetail,
    hideDeviceSeriesDetail,
    showDetailDialog,
    deviceSeriesDetail
  } = useSeries();

  const { hasPermission } = usePermission({
    requiredPermissions: [permissions.dcpam.edit],
  });

  const characterColumns = getDeviceSeriesColumns({
    onSetPolicy: hasPermission ? showResourcePolicyOperation : undefined,
    isDisabled: !hasPermission,
    onShowDetail: showDeviceSeriesDetail,
  });

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={characterColumns}
            data={deviceSeries}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            tableScroll={false}
            showPagination={false}
            toolbarComponent={CharacterToolbar}
          />
        </div>
      </NakedCard>

      <ShelfDialog open={showShelfDialog} />

      <BatchShelfDialog open={showBatchShelfDialog} />

      <DeviceSeriesDetailDialog
        deviceSeries={deviceSeriesDetail}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideDeviceSeriesDetail();
          }
        }}
      />
    </>
  );
}

export { SeriesTable };

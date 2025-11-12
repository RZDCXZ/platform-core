"use client";

import { useSeriesColumns } from "@/app/(admin)/dcpam/partners/[id]/series/series-columns";
import { useSeries } from "@/app/(admin)/dcpam/partners/[id]/series/use-series";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { DeviceSeriesDetailDialog } from "./series-detail-dialog";
import { CharacterToolbar } from "./series-toolbar";

function SeriesTable() {
  const {
    deviceSeries,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    hideDeviceSeriesDetail,
    showDetailDialog,
    deviceSeriesDetail,
  } = useSeries();

  const seriesColumns = useSeriesColumns();

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={seriesColumns}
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

"use client";

import { DeviceSeriesDetailDialog } from "@/app/(admin)/dcpam/partners/[id]/series/series-detail-dialog";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { getSeriesColumns } from "./series-columns";
import { SeriesTableToolbar } from "./series-table-toolbar";
import { useSeries } from "./use-series";

function SeriesTable() {
  const {
    series,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    showDeviceSeriesDetail,
    hideDeviceSeriesDetail,
    showDetailDialog,
    deviceSeriesDetail
  } = useSeries();

  const seriesColumns = getSeriesColumns({
    onShowDetail: showDeviceSeriesDetail,
  });

  return (
    <>

      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={seriesColumns}
            data={series}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            tableScroll
            showPagination={false}
            toolbarComponent={SeriesTableToolbar}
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

"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { getSeriesColumns } from "./series-columns";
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
  } = useSeries();

  const seriesColumns = getSeriesColumns();

  return (
    <Card>
      <CardContent>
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
        />
      </CardContent>
    </Card>
  );
}

export { SeriesTable };

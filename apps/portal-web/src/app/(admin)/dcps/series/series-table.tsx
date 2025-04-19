'use client';

import { Card, CardBody } from '@repo/ui/cards';
import { ControlledDataTable } from '@repo/ui/data-table';

import { stringToSortingState } from '@/helpers/search';

import { getSeriesColumns } from './series-columns';
import { useSeries } from './use-series';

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
      <CardBody>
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
      </CardBody>
    </Card>
  );
}

export { SeriesTable };

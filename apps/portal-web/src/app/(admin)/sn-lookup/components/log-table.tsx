'use client';

import { Card, CardBody } from '@repo/ui/cards';
import { ControlledDataTable } from '@repo/ui/data-table';

import { useLog } from '@/app/(admin)/sn-lookup/use-log';

import { getLogColumns } from './log-columns';

function LogTable() {
  const { logs, handlePageChange, onSortingChange, sorting } = useLog();
  const logColumns = getLogColumns();

  return (
    <Card>
      <CardBody>
        <ControlledDataTable
          columns={logColumns}
          data={logs}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={onSortingChange}
          pageIndex={0}
          pageSize={10}
          showPagination={false}
          sorting={sorting}
          total={10}
        />
      </CardBody>
    </Card>
  );
}

export { LogTable };

'use client';

import { Card, CardBody } from '@repo/ui/cards';
import { ControlledDataTable } from '@repo/ui/data-table';

import { stringToSortingState } from '@/helpers/search';

import { partnerColumns } from './partner-columns';
import { usePartners } from './use-partners';

function PartnerTable() {
  const {
    partners,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = usePartners();

  const columns = partnerColumns();

  return (
    <Card>
      <CardBody>
        <ControlledDataTable
          columns={columns}
          data={partners}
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

export { PartnerTable };

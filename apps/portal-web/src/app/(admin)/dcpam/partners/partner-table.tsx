"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { partnerColumns } from "./partner-columns";
import { usePartners } from "./use-partners";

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
      <CardContent>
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
      </CardContent>
    </Card>
  );
}

export { PartnerTable };

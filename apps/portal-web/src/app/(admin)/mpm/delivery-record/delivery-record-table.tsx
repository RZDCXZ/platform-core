"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useDeliveryRecordColumns } from "./delivery-record-columns";
import { DeliveryRecordTableToolbar } from "./delivery-record-table-toolbar";
import { useDeliveryRecord } from "./use-delivery-record";

function DeliveryRecordTable() {
  const {
    deliveryRecords,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useDeliveryRecord();

  const columns = useDeliveryRecordColumns();

  return (
    <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card grow overflow-auto">
        <ControlledDataTable
          columns={columns}
          data={deliveryRecords}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          tableScroll={false}
          showPagination={false}
          toolbarComponent={DeliveryRecordTableToolbar}
        />
      </div>
    </NakedCard>
  );
}

export { DeliveryRecordTable };

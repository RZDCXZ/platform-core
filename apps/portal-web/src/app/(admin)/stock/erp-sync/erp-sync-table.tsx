"use client";

import { useState } from "react";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useErpSyncColumns } from "./erp-sync-columns";
import { ErpSyncTableToolbar } from "./erp-sync-table-toolbar";
import { FileSelectionDialog } from "./file-selection-dialog";
import { useErpSync } from "./use-erp-sync";

export function ErpSyncTable() {
  const [filePickerVisible, setFilePickerVisible] = useState(false);

  const {
    erpSyncRecords,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = useErpSync();

  const columns = useErpSyncColumns();

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={columns}
          data={erpSyncRecords}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          tableScroll={false}
          showPagination={false}
          toolbarComponent={(props) => (
            <ErpSyncTableToolbar
              {...props}
              onShowModal={() => setFilePickerVisible(true)}
            />
          )}
        />
      </TableCard>

      <FileSelectionDialog
        open={filePickerVisible}
        onOpenChange={setFilePickerVisible}
      />
    </>
  );
}

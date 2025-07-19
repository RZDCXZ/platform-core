"use client";

import { useMemo } from "react";

import { BatchAssignDialog } from "@/app/(admin)/dca/components/batch-assign-dialog";
import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { getDcaColumns } from "./dca-columns";
import { DcaTableToolbar } from "./dca-table-toolbar";
import { useDigitalContentDraft } from "./use-digital-content-draft";

export function DcaTable() {
  const {
    digitalContentDrafts,
    handlePageChange,
    handleSortChange,
    handleUpdateDigitalContentDraft,
    pageIndex,
    pageSize,
    sorting,
    total,
    canEdit,
    batchAssignDialogOpen,
    isLoading,
    batchAssignForm,
    handleBatchAssign,
    setBatchAssignDialogOpen,
  } = useDigitalContentDraft();

  const columns = useMemo(
    () =>
      getDcaColumns({
        handleUpdate: handleUpdateDigitalContentDraft,
      }),
    [handleUpdateDigitalContentDraft],
  );

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={digitalContentDrafts}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              context={{ disableEdit: !canEdit }}
              showPagination={false}
              toolbarComponent={DcaTableToolbar}
            />
          </div>
        </CardContent>
      </Card>
      <BatchAssignDialog
        toatal={total}
        open={batchAssignDialogOpen}
        setOpen={setBatchAssignDialogOpen}
        isLoading={isLoading}
        batchAssignForm={batchAssignForm}
        handleBatchAssign={handleBatchAssign}
      />
    </>
  );
}

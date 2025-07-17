"use client";

import { useMemo } from "react";

import { BatchAssignDialog } from "@/app/(admin)/dca/components/batch-assign-dialog";
import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { getPendingReviewColumns } from "./pending-review-columns";
import { PendingReviewTableToolbar } from "./pending-review-table-toolbar";
import { usePendingReview } from "./use-pending-review";

export function PendingReviewTable() {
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
  } = usePendingReview();

  const columns = useMemo(
    () =>
      getPendingReviewColumns({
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
              toolbarComponent={PendingReviewTableToolbar}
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

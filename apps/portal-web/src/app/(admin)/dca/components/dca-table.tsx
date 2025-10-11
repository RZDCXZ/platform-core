"use client";

import { useDca } from "@/app/(admin)/dca/context";
import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { BatchAssignDialog } from "./batch-assign-dialog";
import { DcaDetailDrawer } from "./dca-detail-drawer";
import { useDcaColumns } from "./dca-table-columns";
import { DcaTableToolbar } from "./dca-table-toolbar";
import { DcaUpdateAnnotation } from "./dca-update-annotation";
import { ResetStatusDialog } from "./reset-status-dialog";

export function DcaTable({ canReset = false }: { canReset?: boolean }) {
  const { hasPermission } = usePermission({
    requiredPermissions: [permissions.dca.edit],
  });

  const {
    digitalContentDrafts,
    handlePageChange,
    handleSortChange,
    toBeResetStatusDraft,
    setToBeResetStatusDraft,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = useDca();

  const columns = useDcaColumns(canReset);
  const toolbars = (props: { pagination?: React.ReactNode }) => (
    <DcaTableToolbar {...props} canReset={canReset} />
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
              context={{ disableEdit: !hasPermission }}
              showPagination={false}
              toolbarComponent={toolbars}
            />
          </div>
        </CardContent>
      </Card>
      <DcaDetailDrawer />
      <BatchAssignDialog />
      <DcaUpdateAnnotation />
      <ResetStatusDialog
        digitalContentDraft={toBeResetStatusDraft}
        onClose={() => setToBeResetStatusDraft(undefined)}
      />
    </>
  );
}

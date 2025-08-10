"use client";

import { useCallback, useMemo } from "react";

import { updateDigitalContentDraftAction } from "@/app/(admin)/dca/action";
import { useDca } from "@/app/(admin)/dca/context";
import {
  ControlledDataTable,
  type UpdateFieldDto,
} from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { BatchAssignDialog } from "./batch-assign-dialog";
import { DcaDetailDrawer } from "./dca-detail-drawer";
import { getColumns } from "./dca-table-columns";
import { DcaTableToolbar } from "./dca-table-toolbar";
import { DcaUpdateAnnotation } from "./dca-update-annotation";

export function DcaTable() {
  const toaster = useToast();

  const { hasPermission } = usePermission({
    requiredPermissions: [permissions.dca.edit],
  });

  const {
    digitalContentDrafts,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    showAssignTo,
  } = useDca();

  const handleUpdateDigitalContentDraft = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const digitalContentDraft = digitalContentDrafts[rowIndex];
      try {
        await updateDigitalContentDraftAction(digitalContentDraft.id, {
          [columnId]: value,
        });
        toaster.success("数字内容已成功更新");
      } catch (error) {
        toaster.error("更新数字内容失败");
      }
    },
    [digitalContentDrafts, toaster],
  );

  const columns = useMemo(
    () =>
      getColumns({
        handleUpdateDigitalContentDraft,
        showAssignTo,
      }),
    [handleUpdateDigitalContentDraft, showAssignTo],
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
              toolbarComponent={DcaTableToolbar}
            />
          </div>
        </CardContent>
      </Card>
      <DcaDetailDrawer />
      <BatchAssignDialog />
      <DcaUpdateAnnotation />
    </>
  );
}

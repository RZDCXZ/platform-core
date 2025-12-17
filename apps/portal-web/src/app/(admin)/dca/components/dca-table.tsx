"use client";

import { useDca } from "@/app/(admin)/dca/context";
import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { BatchAssignDialog } from "./batch-assign-dialog";
import { DcaDetailDrawer } from "./dca-detail-drawer";
import { useDcaColumns } from "./dca-table-columns";
import { DcaTableToolbar } from "./dca-table-toolbar";
import { DcaUpdateAnnotation } from "./dca-update-annotation";

export function DcaTable({ canReset = false }: { canReset?: boolean }) {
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
  } = useDca();

  const columns = useDcaColumns(canReset);
  const toolbars = (props: { pagination?: React.ReactNode }) => (
    <DcaTableToolbar {...props} canReset={canReset} />
  );

  return (
    <>
      <TableCard>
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
      </TableCard>
      <DcaDetailDrawer />
      <BatchAssignDialog />
      <DcaUpdateAnnotation />
    </>
  );
}

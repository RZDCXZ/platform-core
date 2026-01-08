"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useUftColumns } from "./uft-columns";
import { UftTableToolbar } from "./uft-table-toolbar";
import { useUft } from "./use-uft";

function UftTable() {
  const {
    ufts,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useUft();

  const uftColumns = useUftColumns();

  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.um.uft.edit],
  });

  return (
    <TableCard>
      <ControlledDataTable
        columns={uftColumns}
        data={ufts}
        onPageChange={handlePageChange}
        onSortChange={handleSortChange}
        pageIndex={pageIndex}
        pageSize={pageSize}
        sorting={sorting ? stringToSortingState(sorting) : []}
        total={total}
        showPagination={false}
        toolbarComponent={UftTableToolbar}
        context={{ disableEdit: !canEdit }}
      />
    </TableCard>
  );
}

export { UftTable };

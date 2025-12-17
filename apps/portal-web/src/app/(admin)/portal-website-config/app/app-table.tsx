"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { AppTableToolbar } from "./app-table-toolbar";
import { usePortalAppEditColumns } from "./columns";
import { useEditPortalAppList } from "./use-edit-app";

export function EditPortalAppList() {
  const { appList, handleReorderField, canEdit } = useEditPortalAppList();

  const columns = usePortalAppEditColumns();

  return (
    <TableCard>
      <ControlledDataTable
        columns={columns}
        data={appList}
        showPagination={false}
        tableScroll={false}
        canDrag
        context={{ disableEdit: !canEdit }}
        onRowDragEnd={handleReorderField}
        toolbarComponent={AppTableToolbar}
      />
    </TableCard>
  );
}

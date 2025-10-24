"use client";

import { useMaterial } from "@/app/(admin)/bm/context";
import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { ArchiveMaterialModal } from "./archive-material";
import { CreateMaterialDialog } from "./create-material-dialog";
import { DeleteMaterialModal } from "./delete-material-modal";
import { useMaterialColumns } from "./material-table-columns";
import { MaterialTableToolbar } from "./material-table-toolbar";

interface MaterialTableProps {
  basePath: string;
  showActions?: boolean;
}

export function MaterialTable({
  basePath,
  showActions = true,
}: MaterialTableProps) {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.bm.material.edit],
  });

  const {
    materials,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    archived,
  } = useMaterial();

  const { columns, columnVisibility } = useMaterialColumns();

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={materials}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              context={{ disableEdit: archived ? true : !canEdit }}
              showPagination={false}
              toolbarComponent={(props) => (
                <MaterialTableToolbar
                  {...props}
                  basePath={basePath}
                  showActions={showActions}
                />
              )}
              columnVisibility={columnVisibility}
            />
          </div>
        </CardContent>
      </Card>
      {!archived && (
        <>
          <ArchiveMaterialModal />
          <DeleteMaterialModal />
          <CreateMaterialDialog />
        </>
      )}
    </>
  );
}

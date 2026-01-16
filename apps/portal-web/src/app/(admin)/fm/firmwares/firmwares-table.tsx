"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useFirmwareColumns } from "./firmwares-columns";
import { FirmwaresTableToolbar } from "./firmwares-table-toolbar";
import { useFirmwares } from "./use-firmwares";

export function FirmwaresTable() {
  const {
    firmwares,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = useFirmwares();

  const columns = useFirmwareColumns();

  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.fm.firmwares.edit],
  });

  return (
    <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
      <CardContent className="flex h-full flex-col !px-0 !pb-0">
        <div className="flex-1 overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={firmwares}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            tableScroll={false}
            total={total}
            showPagination={false}
            toolbarComponent={FirmwaresTableToolbar}
            context={{ disableEdit: !canEdit }}
          />
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useAchievementTypeColumns } from "./achievement-type-columns";
import { AchievementTypeTableToolbar } from "./achievement-type-table-toolbar";
import { useAchievementType } from "./use-achievement-type";

export function AchievementTypeTable() {
  const {
    achievementTypes,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = useAchievementType();

  const columns = useAchievementTypeColumns();

  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.ach.type.edit],
  });

  return (
    <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
      <CardContent className="flex h-full flex-col !px-0 !pb-0">
        <div className="flex-1 overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={achievementTypes}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            tableScroll={false}
            total={total}
            showPagination={false}
            toolbarComponent={AchievementTypeTableToolbar}
            context={{ disableEdit: !canEdit }}
          />
        </div>
      </CardContent>
    </Card>
  );
}


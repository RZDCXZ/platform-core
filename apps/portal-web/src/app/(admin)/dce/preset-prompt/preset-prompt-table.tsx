"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { usePresetPromptColumns } from "./preset-prompt-columns";
import { PresetPromptTableToolbar } from "./preset-prompt-table-toolbar";
import { usePresetPrompt } from "./use-preset-prompt";

export function PresetPromptTable() {
  const {
    presetPrompts,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = usePresetPrompt();

  const columns = usePresetPromptColumns();

  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  return (
    <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
      <CardContent className="flex h-full flex-col !px-0 !pb-0">
        <div className="flex-1 overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={presetPrompts}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            tableScroll={false}
            total={total}
            showPagination={false}
            toolbarComponent={PresetPromptTableToolbar}
            context={{ disableEdit: !canEdit }}
          />
        </div>
      </CardContent>
    </Card>
  );
}

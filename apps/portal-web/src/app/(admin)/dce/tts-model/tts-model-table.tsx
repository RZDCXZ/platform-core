"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useTtsModelColumns } from "./tts-model-columns";
import { TtsModelTableToolbar } from "./tts-model-table-toolbar";
import { useTtsModel } from "./use-tts-model";

function TtsModelTable() {
  const {
    ttsModels,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useTtsModel();

  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  const ttsModelColumns = useTtsModelColumns();

  return (
    <TableCard>
      <ControlledDataTable
        columns={ttsModelColumns}
        data={ttsModels}
        onPageChange={handlePageChange}
        onSortChange={handleSortChange}
        pageIndex={pageIndex}
        pageSize={pageSize}
        sorting={sorting ? stringToSortingState(sorting) : []}
        total={total}
        showPagination={false}
        toolbarComponent={TtsModelTableToolbar}
        context={{ disableEdit: !canEdit }}
      />
    </TableCard>
  );
}

export { TtsModelTable };

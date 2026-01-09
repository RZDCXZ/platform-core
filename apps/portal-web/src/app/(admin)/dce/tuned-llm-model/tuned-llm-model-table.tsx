"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useTunedLlmModelColumns } from "./tuned-llm-model-columns";
import { TunedLlmModelTableToolbar } from "./tuned-llm-model-table-toolbar";
import { useTunedLlmModel } from "./use-tuned-llm-model";

function TunedLlmModelTable() {
  const {
    tunedLlmModels,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useTunedLlmModel();

  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  const tunedLlmModelColumns = useTunedLlmModelColumns();

  return (
    <TableCard>
      <ControlledDataTable
        columns={tunedLlmModelColumns}
        data={tunedLlmModels}
        onPageChange={handlePageChange}
        onSortChange={handleSortChange}
        pageIndex={pageIndex}
        pageSize={pageSize}
        sorting={sorting ? stringToSortingState(sorting) : []}
        total={total}
        showPagination={false}
        toolbarComponent={TunedLlmModelTableToolbar}
        context={{ disableEdit: !canEdit }}
      />
    </TableCard>
  );
}

export { TunedLlmModelTable };

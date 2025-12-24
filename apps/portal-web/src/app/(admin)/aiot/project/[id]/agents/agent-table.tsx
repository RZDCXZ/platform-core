"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useAgentColumns } from "./agent-columns";
import { AgentDebugDialog } from "./agent-debug-dialog";
import { AgentTableToolbar } from "./agent-table-toolbar";
import { useAgent } from "./use-agent";

function AgentTable() {
  const {
    agents,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useAgent();

  const columns = useAgentColumns();
  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.aiot.project.edit],
  });

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={columns}
          data={agents}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          tableScroll={false}
          showPagination={false}
          toolbarComponent={AgentTableToolbar}
          context={{ disableEdit: !canEdit }}
        />
      </TableCard>
      <AgentDebugDialog />
    </>
  );
}

export { AgentTable };


"use client";

import { useCallback, useState } from "react";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import type { Plan } from "@/features/plan";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { EditChannelDialog } from "./components/edit-channel-dialog";
import { ViewChannelDialog } from "./components/view-channel-dialog";
import { usePlanColumns } from "./plan-columns";
import { PlanTableToolbar } from "./plan-table-toolbar";
import { usePlan } from "./use-plan";

function PlanTable() {
  const {
    plans,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = usePlan();

  // 弹窗状态管理
  const [planAction, setPlanAction] = useState<{
    plan: Plan;
    mode: "view" | "edit";
  } | null>(null);

  const handleClosePlanAction = useCallback(() => {
    setPlanAction(null);
  }, []);

  const handleViewChannel = useCallback((plan: Plan) => {
    setPlanAction({ plan, mode: "view" });
  }, []);

  const handleEditChannel = useCallback((plan: Plan) => {
    setPlanAction({ plan, mode: "edit" });
  }, []);

  const planColumns = usePlanColumns({
    onViewChannel: handleViewChannel,
    onEditChannel: handleEditChannel,
  });

  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.rcm.plan.edit],
  });

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={planColumns}
          data={plans}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          showPagination={false}
          toolbarComponent={PlanTableToolbar}
          context={{ disableEdit: !canEdit }}
        />
      </TableCard>
      {planAction?.mode === "view" && (
        <ViewChannelDialog
          plan={planAction.plan}
          open={!!planAction}
          onOpenChange={(open) => {
            if (!open) {
              handleClosePlanAction();
            }
          }}
          planTitle={planAction.plan.name}
        />
      )}
      {planAction?.mode === "edit" && (
        <EditChannelDialog
          plan={planAction.plan}
          open={!!planAction}
          onOpenChange={(open) => {
            if (!open) {
              handleClosePlanAction();
            }
          }}
          planTitle={planAction.plan.name}
        />
      )}
    </>
  );
}

export { PlanTable };

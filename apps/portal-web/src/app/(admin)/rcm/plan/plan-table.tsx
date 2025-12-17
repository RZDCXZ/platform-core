"use client";

import { useCallback, useState } from "react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import type { Plan } from "@/features/plan";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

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
  const [planAction, setPlanAction] = useState<{ plan: Plan; mode: "view" | "edit" } | null>(null);

  const handleClosePlanAction = useCallback(() => {
    setPlanAction(null);
  }, []);

  const handleViewChannel = useCallback((plan: Plan) => {
    setPlanAction({ plan, mode: "view" });
  }, []);

  const planColumns = usePlanColumns({
    onViewChannel: handleViewChannel,
  });

  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.rcm.plan.edit],
  });

  return (
    <>
      <NakedCard className="flex max-h-full w-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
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
        </div>
      </NakedCard>
      {planAction?.mode === "view" && (
        <ViewChannelDialog
          plan={planAction.plan}
          open={!!planAction}
          onOpenChange={(open) => {
            if (!open) {
              handleClosePlanAction();
            }
          }}
        />
      )}
    </>
  );
}

export { PlanTable };


"use client";

import dayjs from "dayjs";
import { Download, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { ExportModal } from "@/components/xlsx-export-modal";
import { listPlans } from "@/features/plan";
import { permissions } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { toQuery } from "./helper";
import { usePlanColumns } from "./plan-columns";
import { usePlan } from "./use-plan";
export function PlanTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const { plans, setShowCreateDialog, total } = usePlan();
  const [showExportDialog, setShowExportDialog] = useState<boolean>(false);
  const searchParams = useSearchParams();

  const columns = usePlanColumns({
    onViewChannel: () => { },
    onEditChannel: () => { },
  });

  return (
    <>
      <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
        <div className="inline-flex items-center gap-3">
          <PermissionGuard
            requiredPermissions={[permissions.rcm.plan.create]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              size="sm"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus size={16} />
              <span>新建套餐</span>
            </Button>
          </PermissionGuard>

          <PermissionGuard
            requiredPermissions={[permissions.rcm.plan.export]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              size="sm"
              disabled={plans.length === 0}
              onClick={() => setShowExportDialog(true)}
            >
              <Download size={16} />
              <span>导出</span>
            </Button>
          </PermissionGuard>
        </div>
        {pagination}
      </div>
      {showExportDialog && (
        <ExportModal
          api={listPlans}
          args={toQuery(
            Object.fromEntries(
              searchParams?.entries() || [],
            ) as SearchParamsType,
          )}
          columns={columns}
          filename={`套餐${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => setShowExportDialog(false)}
          title="套餐导出"
          total={total}
        />
      )}
    </>
  );
}


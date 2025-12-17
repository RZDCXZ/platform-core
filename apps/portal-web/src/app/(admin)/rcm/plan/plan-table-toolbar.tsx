"use client";

import { Download, Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { usePlan } from "./use-plan";

export function PlanTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const { plans } = usePlan();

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
              onClick={() => { }}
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
              onClick={() => { }}
            >
              <Download size={16} />
              <span>导出</span>
            </Button>
          </PermissionGuard>
        </div>
        {pagination}
      </div>
    </>
  );
}


"use client";

import { Download, Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { useFigurineCard } from "./use-figurine-card";

export function FigurineCardTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const { setShowCreateDialog } = useFigurineCard();

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="flex gap-2">
        <PermissionGuard
          requiredPermissions={[permissions.rcm.figurineCard.create]}
        >
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus size={16} />
            新建F卡
          </Button>
        </PermissionGuard>
        <PermissionGuard
          requiredPermissions={[permissions.rcm.figurineCard.export]}
        >
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
          >
            <Download size={16} />
            导出
          </Button>
        </PermissionGuard>
      </div>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}

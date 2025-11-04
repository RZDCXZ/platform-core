"use client";

import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

export function FigurineCardGenRecordTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <PermissionGuard requiredPermissions={[permissions.rcm.figurineCardGenRecord.create]}>
        <Button
          variant="outline"
          size="sm"
        >
          <Plus className="h-4 w-4" />
          批量创建
        </Button>
      </PermissionGuard>
      <div className="ml-auto">{pagination}</div>
    </div >
  );
}


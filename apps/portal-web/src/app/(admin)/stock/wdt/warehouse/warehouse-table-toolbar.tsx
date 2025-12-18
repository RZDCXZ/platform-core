"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { permissions } from "@/lib/route";

import { CreateWarehouseDialog } from "./create-warehouse-dialog";

export function WarehouseTableToolbar() {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <>
      <div className="bg-card border-separator flex flex-none justify-start border-b-[0.5px] p-4">
        <PermissionGuard requiredPermissions={[permissions.wdt.create]}>
          <ResponsiveButton
            className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            icon={Plus}
            label="新增仓库"
            onClick={() => {
              setShowCreateModal(true);
            }}
          />
        </PermissionGuard>
      </div>
      <CreateWarehouseDialog
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </>
  );
}

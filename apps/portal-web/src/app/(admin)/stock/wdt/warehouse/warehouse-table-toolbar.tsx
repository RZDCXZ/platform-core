"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { CreateWarehouseDialog } from "./create-warehouse-dialog";

export function WarehouseTableToolbar() {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <>
      <div className="bg-card border-separator flex flex-none justify-start border-b-[0.5px] p-4">
        <PermissionGuard requiredPermissions={[permissions.wdt.create]}>
          <Button
            onClick={() => {
              setShowCreateModal(true);
            }}
            variant="outline"
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
          >
            <Plus size={16} />
            新增仓库
          </Button>
        </PermissionGuard>
      </div>
      <CreateWarehouseDialog
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </>
  );
}

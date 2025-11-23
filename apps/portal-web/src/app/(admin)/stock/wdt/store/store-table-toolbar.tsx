"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { CreateStoreDialog } from "./create-store-dialog";

export function StoreTableToolbar() {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <>
      <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
        <PermissionGuard requiredPermissions={[permissions.wdt.create]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowCreateModal(true);
            }}
            variant="outline"
          >
            <Plus size={16} />
            新建店铺
          </Button>
        </PermissionGuard>
      </div>
      <CreateStoreDialog
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </>
  );
}

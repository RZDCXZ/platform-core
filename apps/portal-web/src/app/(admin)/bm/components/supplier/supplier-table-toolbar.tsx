"use client";

import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { CreateSupplierModal } from "./create-supplier";
import { useSupplier } from "./use-supplier";

export function SupplierTableToolbar() {
  const { setShowCreateModal } = useSupplier();

  return (
    <>
      <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
        <div className="flex justify-start gap-3 p-4">
          <PermissionGuard requiredPermissions={[
            permissions.bm.supplier.manage
          ]}>
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              onClick={() => setShowCreateModal(true)}
              variant="outline"
            >
              <Plus size={16} />
              新增供应商
            </Button>
          </PermissionGuard>
        </div>
      </div>

      <CreateSupplierModal />
    </>
  );
}

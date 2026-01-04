"use client";

import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { CreateAppModal } from "./create-app";
import { useEditPortalAppList } from "./use-edit-app";

export function AppTableToolbar() {
  const { setShowCreateModal } = useEditPortalAppList();

  return (
    <>
      <div className="bg-card border-separator flex flex-none justify-start border-b-[0.5px] p-4">
        <PermissionGuard
          requiredPermissions={[permissions.portalWebsiteConfig.create]}
        >
          <Button
            onClick={() => {
              setShowCreateModal(true);
            }}
            variant="outline"
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
          >
            <Plus size={16} />
            新增APP
          </Button>
        </PermissionGuard>
      </div>
      <CreateAppModal />
    </>
  );
}

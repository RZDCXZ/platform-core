"use client";

import { Plus } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { useEditStoreColumns } from "./columns";
import { useEditPortalStoreList } from "./use-edit-store";

export function EditPortalStoreList() {
  const { storeList, setShowCreateModal } = useEditPortalStoreList();

  const columns = useEditStoreColumns();

  return (
    <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card border-separator flex flex-none justify-start border-b-[0.5px] p-4">
        <PermissionGuard
          requiredPermissions={[permissions.partnerProfile.create]}
        >
          <Button
            onClick={() => {
              setShowCreateModal(true);
            }}
            variant="outline"
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
          >
            <Plus size={16} />
            新增店铺
          </Button>
        </PermissionGuard>
      </div>
      <div className="bg-card grow overflow-auto">
        <ControlledDataTable
          columns={columns}
          data={storeList}
          showPagination={false}
          tableScroll={false}
        />
      </div>
    </NakedCard>
  );
}

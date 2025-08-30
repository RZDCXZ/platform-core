"use client";

import { Plus } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { useEditWarehouseColumns } from "./columns";
import { useEditPortalWarehouseList } from "./use-edit-warehouse";

export function EditPortalWarehouseList() {
  const {
    warehouseList,
    setShowCreateModal,
  } = useEditPortalWarehouseList();

  const columns = useEditWarehouseColumns();
  return (
    <>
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
              新增仓库
            </Button>
          </PermissionGuard>
        </div>
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={warehouseList}
            showPagination={false}
            tableScroll={false}
          />
        </div>
      </NakedCard>
    </>
  );
}

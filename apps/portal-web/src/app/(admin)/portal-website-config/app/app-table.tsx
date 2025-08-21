"use client";

import { Plus, } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { usePortalAppEditColumns } from "./columns";
import { CreateAppModal } from "./create-app";
import { DeleteAppModal } from "./delete-app";
import { ShowAppListModal } from "./show-app-dialog";
import { useEditPortalAppList } from "./use-edit-app";

export function EditPortalAppList() {
  const {
    appList,
    setShowCreateModal,
    handleReorderField,
    canEdit,
  } = useEditPortalAppList();

  const columns = usePortalAppEditColumns();

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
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
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={appList}
            showPagination={false}
            tableScroll={false}
            canDrag
            context={{ disableEdit: !canEdit }}
            onRowDragEnd={handleReorderField}
          />
        </div>
      </NakedCard>
      <DeleteAppModal />
      <CreateAppModal />
      <ShowAppListModal />
    </>
  );
}

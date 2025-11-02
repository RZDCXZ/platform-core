"use client";

import { Plus } from "lucide-react";

import { useBom } from "@/app/(admin)/bm/components/use-bom";
import { useMaterial } from "@/app/(admin)/bm/context";
import { PermissionGuard } from "@/components/permission-guard";
import { BaseSheet } from "@/components/sheet/base-sheet";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { BomTable } from "./bom-table";
import { CreateBomModal } from "./create-bom";
import { DeleteBomModal } from "./delete-bom";

export function BomDrawer() {
  const { openDrawer, setOpenDrawer, currentMaterial, archived } =
    useMaterial();
  const { setShowCreateModal } = useBom();
  return (
    <>
      <BaseSheet
        open={openDrawer === "bom"}
        onOpenChange={() => {
          setOpenDrawer(false);
        }}
        title={`${currentMaterial?.name} 的子物料`}
        contentClassName="min-w-[740px]"
      >
        {!archived && (
          <div className="flex items-center justify-start px-4 py-4">
            <PermissionGuard
              requiredPermissions={[permissions.bm.material.edit]}
            >
              <Button
                className="outline-hidden! flex items-center justify-center gap-[10px] rounded-lg"
                onClick={() => {
                  setShowCreateModal(true);
                }}
                size="sm"
              >
                <Plus />
                添加
              </Button>
            </PermissionGuard>
          </div>
        )}
        <BomTable />
      </BaseSheet>
      <CreateBomModal />
      <DeleteBomModal />
    </>
  );
}

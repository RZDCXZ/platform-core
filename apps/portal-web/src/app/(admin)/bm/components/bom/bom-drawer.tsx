"use client";

import { Plus } from "lucide-react";

import { useMaterial } from "@/app/(admin)/bm/context";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { permissions } from "@/lib/route";

import { BomTable } from "./bom-table";

export function BomDrawer() {
  const { openDrawer, setOpenDrawer, currentMaterial, archived } =
    useMaterial();

  return (
    <Sheet
      open={openDrawer === "bom"}
      onOpenChange={() => {
        setOpenDrawer(false);
      }}
    >
      <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[700px] rounded-none pb-4">
        <SheetHeader className="px-6">
          <SheetTitle className="text-sm font-medium">{`${currentMaterial?.name} 的子物料`}</SheetTitle>
        </SheetHeader>

        {!archived && (
          <div className="flex items-center justify-start gap-3 px-6">
            <PermissionGuard
              requiredPermissions={[permissions.bm.material.create]}
            >
              <Button
                className="outline-hidden! flex items-center justify-center gap-[10px] rounded-lg"
                onClick={() => {}}
                size="sm"
              >
                <Plus />
                添加
              </Button>
            </PermissionGuard>
          </div>
        )}

        <BomTable />
      </SheetContent>
    </Sheet>
  );
}

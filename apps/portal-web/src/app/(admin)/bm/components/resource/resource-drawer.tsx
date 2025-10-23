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

import { ResourceTable } from "./resource-table";

export function ResourceDrawer() {
  const { openDrawer, setOpenDrawer, currentMaterial, archived } =
    useMaterial();

  return (
    <Sheet
      open={openDrawer === "resource"}
      onOpenChange={() => setOpenDrawer(false)}
    >
      <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[666px] rounded-none pb-4">
        <SheetHeader className="px-6">
          <SheetTitle className="text-sm font-medium">{`${currentMaterial?.name ?? ""} 的资源`}</SheetTitle>
        </SheetHeader>

        {!archived && (
          <div className="flex items-center justify-start gap-3 px-6 pb-3">
            <PermissionGuard
              requiredPermissions={[permissions.bm.material.create]}
            >
              <Button
                className="outline-hidden! flex items-center gap-[10px] rounded-lg"
                size="sm"
              >
                <Plus />
                新建
              </Button>
            </PermissionGuard>
          </div>
        )}

        <ResourceTable />
      </SheetContent>
    </Sheet>
  );
}

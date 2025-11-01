"use client";

import { Plus } from "lucide-react";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { useFigurine } from "@/app/(admin)/dce/character/use-figurine";
import { PermissionGuard } from "@/components/permission-guard";
import { BaseSheet } from "@/components/sheet";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { CreateFigurineModal } from "./create-figurine";
import { DeleteFigurineModal } from "./delete-figurine";
import { FigurineEditTable } from "./figurine-edit-table";
import FigurineSearchBar from "./figurine-search";

export default function FigurineInfoDrawer() {
  const { openDrawer, setOpenDrawer, character } = useCharacter();
  const { setShowCreateModal } = useFigurine();

  return (
    <>
      <BaseSheet
        open={openDrawer === "figurine"}
        onOpenChange={() => {
          setOpenDrawer(false);
        }}
        title={`${character?.name} 的小塑像`}
        contentClassName="min-w-[666px]"
      >
        <div className="px-4 pt-4">
          <FigurineSearchBar />
        </div>

        <div className="flex items-center justify-start gap-3 px-4 py-4">
          <PermissionGuard requiredPermissions={[permissions.dce.create]}>
            <Button
              className="outline-hidden! flex items-center justify-center gap-[10px] rounded-lg"
              onClick={() => {
                setShowCreateModal(true);
              }}
              size="sm"
            >
              <Plus />
              新建
            </Button>
          </PermissionGuard>
        </div>
        <FigurineEditTable />
      </BaseSheet>
      <CreateFigurineModal />
      <DeleteFigurineModal />
    </>
  );
}

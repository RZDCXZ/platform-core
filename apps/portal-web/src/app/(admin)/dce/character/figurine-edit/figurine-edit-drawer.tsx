"use client";

import { Plus } from "lucide-react";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { useFigurine } from "@/app/(admin)/dce/character/use-figurine";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
      <Sheet
        open={openDrawer === "figurine"}
        onOpenChange={() => {
          setOpenDrawer(false);
        }}
      >
        <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[666px] rounded-none pb-4">
          <SheetHeader className="px-6">
            <SheetTitle className="text-sm font-medium">{`${character?.name} 的小塑像`}</SheetTitle>
          </SheetHeader>

          <div className="px-6">
            <FigurineSearchBar />
          </div>

          <div className="flex items-center justify-start gap-3 px-6">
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
        </SheetContent>
      </Sheet>
      <CreateFigurineModal />
      <DeleteFigurineModal />
    </>
  );
}

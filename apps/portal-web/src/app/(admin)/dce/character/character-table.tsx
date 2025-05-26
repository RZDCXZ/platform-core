"use client";

import { Plus } from "lucide-react";

import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { type ColumnDef, ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { type Character } from "@/features/character";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { CreateCharacterModal } from "./create-character";
import { DeleteCharacterModal } from "./delete-character";

export function CharacterTable({
  columns,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里的类型无法推断
  columns: ColumnDef<Character, any>[];
}) {
  const {
    characters,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    setShowCreateModal,
    canEdit,
  } = useCharacter();

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-4 !pb-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex flex-none items-center justify-between">
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <div className="w-full border-b">
                <Button
                  className="no-underline! outline-hidden! mb-4 ml-4 rounded-lg border text-sm font-normal"
                  onClick={() => {
                    setShowCreateModal(true);
                  }}
                  variant="ghost"
                >
                  <Plus size={16} /> 新增角色
                </Button>
              </div>
            </PermissionGuard>
          </div>

          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={characters}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              context={{ disableEdit: !canEdit }}
            />
          </div>
        </CardContent>
      </Card>
      <CreateCharacterModal />
      <DeleteCharacterModal />
    </>
  );
}

"use client";

import { Plus } from "@repo/ui/icons";

import CharacterTab from "@/app/(admin)/dce/character/character-tab";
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
      <Card className="flex grow flex-col overflow-hidden">
        <CardContent className="h-full !pb-0">
          <div className="flex flex-none items-center justify-between">
            <CharacterTab />
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="!no-underline !outline-none"
                onClick={() => {
                  setShowCreateModal(true);
                }}
                variant="link"
              >
                <Plus size={16} /> 新增
              </Button>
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

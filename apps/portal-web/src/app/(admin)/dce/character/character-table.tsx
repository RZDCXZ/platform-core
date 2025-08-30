"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useCharacterColumns } from "./character-columns";
import { CharacterShelf } from "./character-shelf";
import { CharacterTableToolbar } from "./character-table-toolbar";
import { DeleteCharacterModal } from "./delete-character";
import { useCharacter } from "./use-character";

export function CharacterTable() {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const {
    characters,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    toBeDeleteCharacter,
    setToBeDeleteCharacter,
    showShelfDrawer,
    setShowShelfDrawer,
    shelfCharacter,
  } = useCharacter();

  const { columns, columnVisibility } = useCharacterColumns();

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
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
              showPagination={false}
              toolbarComponent={CharacterTableToolbar}
              columnVisibility={columnVisibility}
            />
          </div>
        </CardContent>
      </Card>
      <DeleteCharacterModal
        character={toBeDeleteCharacter}
        onClose={() => setToBeDeleteCharacter(undefined)}
      />
      <CharacterShelf
        open={showShelfDrawer}
        onOpenChange={setShowShelfDrawer}
        character={shelfCharacter}
      />
    </>
  );
}

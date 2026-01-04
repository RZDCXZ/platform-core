"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useCharacterColumns } from "./character-columns";
import { CharacterDebugDialog } from "./character-debug-dialog";
import { CharacterShelf } from "./character-shelf";
import { CharacterTableToolbar } from "./character-table-toolbar";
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
    showShelfDrawer,
    setShowShelfDrawer,
    shelfCharacter,
  } = useCharacter();

  const { columns, columnVisibility } = useCharacterColumns();

  return (
    <>
      <TableCard>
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
      </TableCard>
      <CharacterShelf
        open={showShelfDrawer}
        onOpenChange={setShowShelfDrawer}
        character={shelfCharacter}
      />
      <CharacterDebugDialog />
    </>
  );
}

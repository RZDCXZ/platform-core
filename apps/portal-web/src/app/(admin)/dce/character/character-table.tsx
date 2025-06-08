"use client";

import { type ColumnDef, ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { type Character } from "@/features/character";
import { stringToSortingState } from "@/helpers/search";

import { CharacterTableToolbar } from "./character-table-toolbar";
import { CreateCharacterModal } from "./create-character";
import { DeleteCharacterModal } from "./delete-character";
import { useCharacter } from "./use-character";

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
    canEdit,
  } = useCharacter();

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
            />
          </div>
        </CardContent>
      </Card>
      <CreateCharacterModal />
      <DeleteCharacterModal />
    </>
  );
}

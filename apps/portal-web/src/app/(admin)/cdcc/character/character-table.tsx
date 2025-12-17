"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useCharacterColumns } from "./character-columns";
import { CharacterDetailDialog } from "./character-detail-dialog";
import { CharacterTableToolbar } from "./character-table-toolbar";
import { useCharacters } from "./use-character";

function CharacterTable() {
  const {
    characters,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    hideCharacterDetail,
    characterDetail,
    showDetailDialog,
  } = useCharacters();

  const columns = useCharacterColumns();

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={columns}
          data={characters}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          tableScroll={false}
          showPagination={false}
          toolbarComponent={CharacterTableToolbar}
        />
      </TableCard>
      <CharacterDetailDialog
        character={characterDetail}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideCharacterDetail();
          }
        }}
      />
    </>
  );
}

export { CharacterTable };

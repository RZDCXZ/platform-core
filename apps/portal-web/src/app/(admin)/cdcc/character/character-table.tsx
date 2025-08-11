"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { characterColumns } from "./character-columns";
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
    showCharacterDetail,
    hideCharacterDetail,
    characterDetail,
    showDetailDialog,
  } = useCharacters();

  const columns = characterColumns({ onShowDetail: showCharacterDetail });

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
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
        </div>
      </NakedCard>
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

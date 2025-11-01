"use client";

import { useCharacterColumns } from "@/app/(admin)/dcpam/partners/[id]/characters/character-columns";
import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { BaseDialog } from "@/components/dialog";
import { stringToSortingState } from "@/helpers/search";

import { BatchShelfDialog } from "./batch-shelf-dialog";
import { CharacterInfo } from "./character-info";
import { CharacterToolbar } from "./character-toolbar";
import { ShelfDialog } from "./shelf-dialog";

function CharacterTable() {
  const {
    characters,
    showCharacterInfo,
    setShowCharacterInfo,
    characterInfo,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    showShelfDialog,
    showBatchShelfDialog,
  } = useCharacters();

  const characterColumns = useCharacterColumns();

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={characterColumns}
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
            toolbarComponent={CharacterToolbar}
          />
        </div>
      </NakedCard>
      <BaseDialog
        open={showCharacterInfo}
        onOpenChange={setShowCharacterInfo}
        title="查看企业详细信息"
      >
        <CharacterInfo character={characterInfo} isShowTunedLLM={true} />
      </BaseDialog>

      <ShelfDialog open={showShelfDialog} />

      <BatchShelfDialog open={showBatchShelfDialog} />
    </>
  );
}

export { CharacterTable };

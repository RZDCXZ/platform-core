"use client";

import { useCharacterColumns } from "@/app/(admin)/dcpam/partners/[id]/characters/character-columns";
import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { BaseDialog } from "@/components/dialog";
import { stringToSortingState } from "@/helpers/search";

import { CharacterInfo } from "./character-info";
import { CharacterToolbar } from "./character-toolbar";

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
  } = useCharacters();

  const characterColumns = useCharacterColumns();

  return (
    <>
      <TableCard>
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
      </TableCard>
      <BaseDialog
        open={showCharacterInfo}
        onOpenChange={setShowCharacterInfo}
        title="查看企业详细信息"
      >
        <CharacterInfo character={characterInfo} isShowTunedLLM={true} />
      </BaseDialog>
    </>
  );
}

export { CharacterTable };

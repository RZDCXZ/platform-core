"use client";

import { getCharacterColumns } from "@/app/(admin)/dcpam/partners/[id]/characters/character-columns";
import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type Character } from "@/features/character";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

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
    setCharacterInfo,
    showResourcePolicyOperation,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    showShelfDialog,
    showBatchShelfDialog,
  } = useCharacters();

  const { hasPermission } = usePermission({
    requiredPermissions: [permissions.dcpam.edit],
  });

  const characterColumns = getCharacterColumns({
    onShowDetail: (character: Character) => {
      setShowCharacterInfo(true);
      setCharacterInfo(character);
    },
    onSetPolicy: hasPermission ? showResourcePolicyOperation : undefined,
    isDisabled: !hasPermission,
  });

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

      <Dialog open={showCharacterInfo} onOpenChange={setShowCharacterInfo}>
        <DialogContent className="p-0">
          <DialogHeader>
            <DialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              角色详情
            </DialogTitle>
            <CharacterInfo character={characterInfo} />
          </DialogHeader>
        </DialogContent>
      </Dialog>

      <ShelfDialog open={showShelfDialog} />

      <BatchShelfDialog open={showBatchShelfDialog} />
    </>
  );
}

export { CharacterTable };

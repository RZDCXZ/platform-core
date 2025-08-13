"use client";

import { Check, X } from "lucide-react";

import { CharacterInfo } from "@/app/(admin)/dcpam/partners/[id]/characters/character-info";
import { BatchShelfDialog } from "@/app/(admin)/dcps/series/[id]/characters/batch-shelf-dialog.tsx";
import { ShelfDialog } from "@/app/(admin)/dcps/series/[id]/characters/shelf-dialog.tsx";
import { SortList } from "@/app/(admin)/dcps/series/[id]/characters/sort-list";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type Character } from "@/features/character";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { getCharacterColumnsInSeries } from "./character-columns";
import { CharacterTableToolbar } from "./character-table-toolbar";
import { useCharactersInSeries } from "./use-characters";

function CharacterTableInSeries() {
  const {
    characters,
    showCharacterInfo,
    setShowCharacterInfo,
    setCharacterInfo,
    characterInfo,
    showAccessPolicyOperation,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    setShowSortCharacterModal,
    showSortCharacterModal,
    handleSetDisplayOrder,
    resetSortList,
    // 批量处理相关
    showShelfDialog,
    showBatchShelfDialog,
  } = useCharactersInSeries();

  const { hasPermission } = usePermission({
    requiredPermissions: [permissions.dcps.edit],
  });

  const characterColumns = getCharacterColumnsInSeries({
    onShowDetail: (character: Character) => {
      setShowCharacterInfo(true);
      setCharacterInfo(character);
    },
    onSetPolicy: hasPermission ? showAccessPolicyOperation : undefined,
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
            toolbarComponent={CharacterTableToolbar}
          />
        </div>
      </NakedCard>
      <Dialog open={showCharacterInfo} onOpenChange={setShowCharacterInfo}>
        <DialogContent className="bg-card text-foreground/80 flex max-h-[600px] w-[460px]
!max-w-none flex-col gap-0 p-0 ">
          <DialogHeader className="h-13 border-border/40 flex justify-center border-b px-5
py-4">
            <DialogTitle className="truncate text-sm">查看角色详细信息</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <CharacterInfo character={characterInfo} isShowTunedLLM={false} />
          </DialogBody>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showSortCharacterModal}
        onOpenChange={() => {
          setShowSortCharacterModal(false);
          resetSortList();
        }}
      >
        <DialogContent className="p-0">
          <DialogHeader>
            <DialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              上架角色排序
            </DialogTitle>
            <SortList />
          </DialogHeader>
          <DialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <Button
              type="button"
              onClick={handleSetDisplayOrder}
              size="sm"
              className="rounded"
            >
              <Check size={16} />
              确认
            </Button>
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded"
              >
                <X size={16} />
                取消
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ShelfDialog open={showShelfDialog} />

      <BatchShelfDialog open={showBatchShelfDialog} />
    </>
  );
}

export { CharacterTableInSeries };

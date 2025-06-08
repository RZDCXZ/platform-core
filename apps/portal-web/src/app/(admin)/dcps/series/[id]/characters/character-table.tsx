"use client";

import { Check, X } from "lucide-react";

import { CharacterInfo } from "@/app/(admin)/dcpam/partners/[id]/characters/character-info";
import { SortList } from "@/app/(admin)/dcps/series/[id]/characters/sort-list";
import { BatchProgressModal } from "@/components/batch-progress-modal";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type Character } from "@/features/character";
import { stringToSortingState } from "@/helpers/search";

import { getCharacterColumnsInSeries } from "./character-columns";
import { CharacterTableToolbar } from "./character-table-toolbar";
import { useCharactersInSeries } from "./use-characters";

function CharacterTableInSeries() {
  const {
    seriesName,
    characters,
    showCharacterInfo,
    setShowCharacterInfo,
    setCharacterInfo,
    characterInfo,
    showAccessPolicyOptionModal,
    showAccessPolicyOperation,
    handleSetPolicy,

    handleSetAllPolicies,
    batchOperationType,
    showAllAccessPolicyOptionModal,
    tableInstance,
    amount,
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
    isDisabled,
    // 批量处理相关
    showBatchProgressModal,
    closeBatchOperation,
    cancelBatchOperation,
    executeBatchOperation,
  } = useCharactersInSeries();

  const characterColumns = getCharacterColumnsInSeries({
    onShowDetail: (character: Character) => {
      setShowCharacterInfo(true);
      setCharacterInfo(character);
    },
    onSetPolicy: showAccessPolicyOperation,
    isDisabled,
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
            ref={tableInstance}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            tableScroll={false}
            showPagination={false}
            toolbarComponent={CharacterTableToolbar}
          />
        </div>
      </NakedCard>
      <Dialog open={showCharacterInfo} onOpenChange={setShowCharacterInfo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>角色详情</DialogTitle>
            <CharacterInfo character={characterInfo} />
          </DialogHeader>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showAccessPolicyOptionModal}>
        <AlertDialogContent className="p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              {characterInfo?.accessPolicy ? "角色下架确认" : "角色上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              {characterInfo?.accessPolicy
                ? `确认将 ${characterInfo.name} 这个角色从设备系列 ${seriesName} 下架吗?`
                : `确认将 ${characterInfo?.name} 这个角色上架至设备系列 ${seriesName} 吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <AlertDialogAction onClick={handleSetPolicy} className="rounded">
              <Check size={16} />
              确认
            </AlertDialogAction>
            <AlertDialogCancel
              className="rounded"
              onClick={() => {
                showAccessPolicyOperation();
              }}
            >
              <X size={16} />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showAllAccessPolicyOptionModal}>
        <AlertDialogContent className="p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              {batchOperationType === "remove"
                ? "角色下架确认"
                : "角色上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              {batchOperationType === "remove"
                ? `确认将这 ${amount} 个角色从设备系列 ${seriesName} 下架吗?`
                : `确认将这 ${amount} 个角色上架至设备系列 ${seriesName} 吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <AlertDialogAction
              onClick={handleSetAllPolicies}
              className="rounded"
            >
              <Check size={16} />
              确认
            </AlertDialogAction>
            <AlertDialogCancel
              onClick={cancelBatchOperation}
              className="rounded"
            >
              <X size={16} />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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

      <BatchProgressModal
        open={showBatchProgressModal}
        title={`${batchOperationType === "remove" ? "角色下架" : "角色上架"}进度`}
        onExecute={executeBatchOperation}
        onClose={closeBatchOperation}
      />
    </>
  );
}

export { CharacterTableInSeries };

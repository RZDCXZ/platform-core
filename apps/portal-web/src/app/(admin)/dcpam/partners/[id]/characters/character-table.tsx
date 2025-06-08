"use client";

import { Check, X } from "lucide-react";

import { getCharacterColumns } from "@/app/(admin)/dcpam/partners/[id]/characters/character-columns";
import { useCharacters } from "@/app/(admin)/dcpam/partners/[id]/characters/use-characters";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type Character } from "@/features/character";
import { stringToSortingState } from "@/helpers/search";

import { CharacterInfo } from "./character-info";
import { CharacterToolbar } from "./character-toolbar";

function CharacterTable() {
  const {
    scope,
    characters,
    showCharacterInfo,
    setShowCharacterInfo,
    characterInfo,
    setCharacterInfo,
    showAccessPolicyOperation,
    showAccessPolicyOptionModal,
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
    isDisabled,
    // 批量处理相关
    showBatchProgressModal,
    closeBatchOperation,
    cancelBatchOperation,
    executeBatchOperation,
  } = useCharacters();

  const characterColumns = getCharacterColumns({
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

      <AlertDialog open={showAccessPolicyOptionModal}>
        <AlertDialogContent className="p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              {characterInfo?.accessPolicy ? "角色下架确认" : "角色上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              {characterInfo?.accessPolicy
                ? `确认将 ${characterInfo.name} 这个角色从企业 ${scope} 下架吗?`
                : `确认将 ${characterInfo?.name} 这个角色上架至企业 ${scope} 吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <AlertDialogAction className="rounded-lg" onClick={handleSetPolicy}>
              <Check size={16} />
              确认
            </AlertDialogAction>
            <AlertDialogCancel
              className="rounded-lg"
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
                ? `确认将这 ${amount} 个角色从企业 ${scope} 下架吗?`
                : `确认将这 ${amount} 个角色上架至企业 ${scope} 吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <AlertDialogAction
              className="rounded-lg"
              onClick={handleSetAllPolicies}
            >
              <Check size={16} />
              确认
            </AlertDialogAction>
            <AlertDialogCancel
              className="rounded-lg"
              onClick={() => {
                cancelBatchOperation();
              }}
            >
              <X size={16} />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BatchProgressModal
        open={showBatchProgressModal}
        title={`${batchOperationType === "remove" ? "角色下架" : "角色上架"}进度`}
        onExecute={executeBatchOperation}
        onClose={closeBatchOperation}
      />
    </>
  );
}

export { CharacterTable };

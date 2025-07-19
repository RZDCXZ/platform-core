"use client";

import { Check, X } from "lucide-react";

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
import { stringToSortingState } from "@/helpers/search";

import { SortList } from "./sort-list";
import { useVoice } from "./use-voices";
import { getVoiceColumns } from "./voices-columns";
import { VoiceToolbar } from "./voices-toolbar";

function VoiceTable() {
  const {
    characterName,
    voices,
    voiceInfo,
    showAccessPolicyOperation,
    handleSetPolicy,
    showAccessPolicyOptionModal,
    showAllAccessPolicyOperation,
    handleSetAllPolicies,
    batchOperationType,
    showAllAccessPolicyOptionModal,
    tableInstance,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    canPublish,
    showBatchProgressModal,
    closeBatchOperation,
    executeBatchOperation,
    showSortVoiceModal,
    setShowSortVoiceModal,
    handleSetDisplayOrder,
    resetSortList,
  } = useVoice();

  const voiceColumns = getVoiceColumns({
    onSetPolicy: showAccessPolicyOperation,
    canPublish,
  });

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={voiceColumns}
            data={voices}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            ref={tableInstance}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            showPagination={false}
            toolbarComponent={VoiceToolbar}
          />
        </div>
      </NakedCard>

      <AlertDialog open={showAccessPolicyOptionModal}>
        <AlertDialogContent className="p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              {voiceInfo?.accessPolicy ? "声音下架确认" : "声音上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              {voiceInfo?.accessPolicy
                ? `确认将 ${voiceInfo.name} 这个声音从角色 ${characterName} 下架吗?`
                : `确认将 ${voiceInfo?.name} 这个声音上架至角色 ${characterName} 吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <AlertDialogAction onClick={handleSetPolicy} className="rounded-lg">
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
                ? "声音下架确认"
                : "声音上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              {batchOperationType === "remove"
                ? `确认将该页声音全部从角色 ${characterName} 下架吗?`
                : `确认将该页声音全部从角色 ${characterName} 上架吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <AlertDialogAction
              onClick={handleSetAllPolicies}
              className="rounded-lg"
            >
              <Check size={16} />
              确认
            </AlertDialogAction>
            <AlertDialogCancel
              className="rounded-lg"
              onClick={() => {
                showAllAccessPolicyOperation();
              }}
            >
              <X size={16} />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Dialog
        open={showSortVoiceModal}
        onOpenChange={(open) => {
          setShowSortVoiceModal(open);
          if (!open) {
            resetSortList();
          }
        }}
      >
        <DialogContent className="p-0">
          <DialogHeader>
            <DialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              上架声音排序
            </DialogTitle>
            <SortList />
          </DialogHeader>
          <DialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <Button
              type="button"
              size="sm"
              onClick={handleSetDisplayOrder}
              className="rounded-lg"
            >
              <Check size={16} />
              确认
            </Button>
            <DialogClose asChild>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-lg"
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
        title={`${batchOperationType === "remove" ? "声音下架" : "声音上架"}进度`}
        onExecute={executeBatchOperation}
        onClose={closeBatchOperation}
      />
    </>
  );
}

export { VoiceTable };

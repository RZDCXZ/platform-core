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

import { getChatTopicColumns } from "./chat-topics-columns";
import { ChatTopicToolbar } from "./chat-topics-toolbar";
import { SortList } from "./sort-list";
import { useChatTopic } from "./use-chat-topics";

function ChatTopicTable() {
  const {
    characterName,
    chatTopics,
    chatTopicInfo,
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
    handleSetDisplayOrder,
    showSortChatTopicModal,
    setShowSortChatTopicModal,
    sorting,
    pageIndex,
    pageSize,
    total,
    canPublish,
    showBatchProgressModal,
    closeBatchOperation,
    executeBatchOperation,
    resetSortList,
  } = useChatTopic();

  const chatTopicColumns = getChatTopicColumns({
    onSetPolicy: showAccessPolicyOperation,
    canPublish,
  });

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={chatTopicColumns}
            data={chatTopics}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            ref={tableInstance}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            showPagination={false}
            toolbarComponent={ChatTopicToolbar}
          />
        </div>
      </NakedCard>

      <AlertDialog open={showAccessPolicyOptionModal}>
        <AlertDialogContent className="p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              {chatTopicInfo?.accessPolicy
                ? "聊天主题下架确认"
                : "聊天主题上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              {chatTopicInfo?.accessPolicy
                ? `确认将 ${chatTopicInfo.title} 这个聊天主题从角色 ${characterName} 下架吗?`
                : `确认将 ${chatTopicInfo?.title} 这个聊天主题上架至角色 ${characterName} 吗?`}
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
                ? "聊天主题下架确认"
                : "聊天主题上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              {batchOperationType === "remove"
                ? `确认将该页聊天主题全部从角色 ${characterName} 下架吗?`
                : `确认将该页聊天主题全部从角色 ${characterName} 上架吗?`}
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
        open={showSortChatTopicModal}
        onOpenChange={(open) => {
          setShowSortChatTopicModal(open);
          if (!open) {
            resetSortList();
          }
        }}
      >
        <DialogContent className="p-0">
          <DialogHeader>
            <DialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              上架聊天主题排序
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
        title={`${batchOperationType === "remove" ? "聊天主题下架" : "聊天主题上架"}进度`}
        onExecute={executeBatchOperation}
        onClose={closeBatchOperation}
      />
    </>
  );
}

export { ChatTopicTable };

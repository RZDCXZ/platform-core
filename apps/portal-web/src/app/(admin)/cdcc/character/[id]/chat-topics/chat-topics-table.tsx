"use client";

import { Check, X } from "lucide-react";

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
import { stringToSortingState } from "@/helpers/search";

import { BatchShelfDialog } from "./batch-shelf-dialog";
import { useChatTopicColumns } from "./chat-topics-columns";
import { ChatTopicDetailDialog } from "./chat-topics-detail-dialog";
import { ChatTopicToolbar } from "./chat-topics-toolbar";
import { ShelfDialog } from "./shelf-dialog";
import { SortList } from "./sort-list";
import { useChatTopic } from "./use-chat-topics";

function ChatTopicTable() {
  const {
    chatTopics,
    handlePageChange,
    handleSortChange,
    handleSetDisplayOrder,
    showSortChatTopicModal,
    setShowSortChatTopicModal,
    sorting,
    pageIndex,
    pageSize,
    total,
    resetSortList,
    showShelfDialog,
    showBatchShelfDialog,
    chatTopicDetail,
    showDetailDialog,
    hideChatTopicDetail,
  } = useChatTopic();

  const chatTopicColumns = useChatTopicColumns();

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
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            showPagination={false}
            toolbarComponent={ChatTopicToolbar}
          />
        </div>
      </NakedCard>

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
          </DialogHeader>
          <DialogBody className="p-0">
            <SortList />
          </DialogBody>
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

      <ShelfDialog open={showShelfDialog} />
      <BatchShelfDialog open={showBatchShelfDialog} />
      <ChatTopicDetailDialog
        chatTopic={chatTopicDetail}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideChatTopicDetail();
          }
        }}
      />
    </>
  );
}

export { ChatTopicTable };

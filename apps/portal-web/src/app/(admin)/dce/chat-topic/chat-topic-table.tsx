"use client";

import { NakedCard } from "@/components/card-container";
import { type ColumnDef, ControlledDataTable } from "@/components/data-table";
import { type ChatTopic } from "@/features/chat-topics";
import { stringToSortingState } from "@/helpers/search";

import { ChatTopicTableToolbar } from "./chat-topic-table-toolbar";
import { CreateChatTopicModal } from "./create-chat-topic";
import { DeleteChatTopicModal } from "./delete-chat-topic";
import { useChatTopic } from "./use-chat-topic";

export function ChatTopicTable({
  columns,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里的类型无法推断
  columns: ColumnDef<ChatTopic, any>[];
}) {
  const {
    chatTopics,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    canEdit,
  } = useChatTopic();

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={chatTopics}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            tableScroll={false}
            total={total}
            context={{ disableEdit: !canEdit }}
            showPagination={false}
            toolbarComponent={ChatTopicTableToolbar}
          />
        </div>
      </NakedCard>
      <CreateChatTopicModal />
      <DeleteChatTopicModal />
    </>
  );
}

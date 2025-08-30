"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useChatTopicColumns } from "./chat-topic-columns";
import { ChatTopicShelf } from "./chat-topic-shelf";
import { ChatTopicTableToolbar } from "./chat-topic-table-toolbar";
import { DeleteChatTopicModal } from "./delete-chat-topic";
import { useChatTopic } from "./use-chat-topic";

export function ChatTopicTable() {
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const {
    chatTopics,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    toBeDeleteChatTopic,
    setToBeDeleteChatTopic,
    showShelfDrawer,
    setShowShelfDrawer,
    shelfChatTopic,
  } = useChatTopic();

  const { columns, columnVisibility } = useChatTopicColumns();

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
            columnVisibility={columnVisibility}
          />
        </div>
      </NakedCard>
      <DeleteChatTopicModal
        chatTopic={toBeDeleteChatTopic}
        onClose={() => setToBeDeleteChatTopic(undefined)}
      />
      <ChatTopicShelf
        open={showShelfDrawer}
        onOpenChange={setShowShelfDrawer}
        chatTopic={shelfChatTopic}
      />
    </>
  );
}

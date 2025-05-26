"use client";

import { Plus } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { type ColumnDef, ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type ChatTopic } from "@/features/chat-topics";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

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
    setShowCreateModal,
    canEdit,
  } = useChatTopic();

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
          <PermissionGuard requiredPermissions={[permissions.dce.create]}>
            <Button
              onClick={() => {
                setShowCreateModal(true);
              }}
              variant="outline"
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            >
              <Plus size={16} />
              新增聊天主题
            </Button>
          </PermissionGuard>
        </div>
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
          />
        </div>
      </NakedCard>
      <CreateChatTopicModal />
      <DeleteChatTopicModal />
    </>
  );
}

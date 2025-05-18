"use client";

import { Plus } from "@repo/ui/icons";

import { type ColumnDef, ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { type ChatTopic } from "@/features/chat-topics";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import ChatTopicTab from "./chat-topic-tab";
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
      <Card className="flex grow flex-col overflow-hidden">
        <CardContent className="h-full !pb-0">
          <div className="flex flex-none items-center justify-between">
            <ChatTopicTab />
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="!no-underline !outline-none"
                onClick={() => {
                  setShowCreateModal(true);
                }}
                variant="link"
              >
                <Plus size={16} />
                新增
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex-1 overflow-auto">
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
        </CardContent>
      </Card>
      <CreateChatTopicModal />
      <DeleteChatTopicModal />
    </>
  );
}

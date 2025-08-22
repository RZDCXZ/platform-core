"use client";

import { useCallback, useMemo, useState } from "react";

import { NakedCard } from "@/components/card-container";
import {
  ControlledDataTable,
  type UpdateFieldDto,
} from "@/components/data-table";
import { type ChatTopic } from "@/features/chat-topics";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { updateChatTopicAction } from "./action";
import { getChatTopicColumns } from "./chat-topic-columns";
import { ChatTopicShelf } from "./chat-topic-shelf";
import { ChatTopicTableToolbar } from "./chat-topic-table-toolbar";
import { DeleteChatTopicModal } from "./delete-chat-topic";
import { useChatTopic } from "./use-chat-topic";

export function ChatTopicTable({ currentTab }: { currentTab: string }) {
  const toaster = useToast();

  // 权限检查
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  const { hasPermission: canView } = usePermission({
    requiredPermissions: [permissions.dce.view],
  });
  const { hasPermission: canShelf } = usePermission({
    requiredPermissions: [permissions.dce.shelf],
  });

  const {
    chatTopics,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    tunedLlmOptions,
    setChatTopic,
    setOpenDrawer,
  } = useChatTopic();

  const [toBeDeleteChatTopic, setToBeDeleteChatTopic] = useState<
    ChatTopic | undefined
  >();
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfChatTopic, setShelfChatTopic] = useState<ChatTopic | undefined>();

  const handleUpdateChatTopic = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const _chatTopic = chatTopics[rowIndex];
      try {
        // 处理批量更新
        const updatePayload =
          columnId === "_batch"
            ? (value as Record<string, unknown>)
            : { [columnId]: value };

        const response = await updateChatTopicAction(
          _chatTopic.id,
          updatePayload,
        );
        if (response.success) {
          toaster.success("聊天主题列表更新成功");
        } else {
          toaster.error(response.message || "聊天主题列表更新失败");
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [chatTopics, toaster],
  );

  const showDeleteConfirm = useCallback(
    (id?: ChatTopic["id"]) => {
      if (!id) {
        setToBeDeleteChatTopic(undefined);
      } else {
        setToBeDeleteChatTopic(chatTopics.find(({ id: cid }) => cid === id));
      }
    },
    [chatTopics],
  );

  const handleShowShelfDrawer = useCallback(
    (open: boolean, chatTopic?: ChatTopic) => {
      setShelfChatTopic(chatTopic);
      setShowShelfDrawer(open);
    },
    [],
  );

  const columns = useMemo(
    () =>
      getChatTopicColumns({
        handleUpdate: handleUpdateChatTopic,
        onDelete: showDeleteConfirm,
        canDelete,
        canEdit,
        canView,
        tunedLlmOptions,
        setChatTopic,
        setOpenDrawer,
        handleShowShelfDrawer,
        canShelf,
      }),
    [
      handleUpdateChatTopic,
      showDeleteConfirm,
      canDelete,
      canEdit,
      canView,
      tunedLlmOptions,
      setChatTopic,
      setOpenDrawer,
      handleShowShelfDrawer,
      canShelf,
    ],
  );

  const columnVisibility = useMemo(() => {
    const visibility: Record<string, boolean> = {};

    columns.forEach((column) => {
      if (column.id) {
        const isVisible = column.meta?.tabs?.includes(currentTab) ?? false;
        visibility[column.id] = isVisible;
      }
    });

    return visibility;
  }, [columns, currentTab]);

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
        canShelf={canShelf}
      />
    </>
  );
}

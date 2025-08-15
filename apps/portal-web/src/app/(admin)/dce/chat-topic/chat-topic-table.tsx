"use client";

import { useMemo } from "react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { getChatTopicColumns } from "./chat-topic-columns";
import { ChatTopicShelf } from "./chat-topic-shelf";
import { ChatTopicTableToolbar } from "./chat-topic-table-toolbar";
import { CreateChatTopicModal } from "./create-chat-topic";
import { DeleteChatTopicModal } from "./delete-chat-topic";
import { useChatTopic } from "./use-chat-topic";

export function ChatTopicTable({ currentTab }: { currentTab: string }) {
  const {
    chatTopics,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    canEdit,
    canView,
    handleUpdateChatTopic,
    tunedLlmOptions,
    canDelete,
    showDeleteConfirm,
    setChatTopic,
    setOpenDrawer,
    handleShowShelfDrawer,
    canShelf,
  } = useChatTopic();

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
      <CreateChatTopicModal />
      <DeleteChatTopicModal />
      <ChatTopicShelf />
    </>
  );
}

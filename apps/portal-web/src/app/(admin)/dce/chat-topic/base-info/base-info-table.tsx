"use client";

import { useMemo } from "react";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { Plus, X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";
import { getBaseInfoColumns } from "./base-info-columns";
import ChatTopicTab from "../chat-topic-tab";
import { useChatTopic } from "../use-chat-topic";
import { ChatTopicCreateModal, ChatTopicDeleteModal } from "../chat-topic-modals";

export function ChatTopicBaseInfoTable() {
  const {
    chatTopics,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    deleteConfirmRef,
    toBeDelete,
    handleDelete,
    showDeleteConfirm,
    canDelete,
    handleUpdateChatTopic,
    createRef,
    isLoading,
    createControl,
    handleCreateChatTopic,
  } = useChatTopic();

  const columns = useMemo(() => {
      return getBaseInfoColumns({
        handleUpdate: handleUpdateChatTopic,
        canDelete,
        onDelete: showDeleteConfirm,
      });
  }, [
    canDelete,
    handleUpdateChatTopic,
    showDeleteConfirm,
  ]);

  return (
    <>
      <Card className="flex-grow flex flex-col overflow-hidden">
        <CardBody className="h-full !pb-0">
          <div className="flex justify-between items-center">
            <ChatTopicTab />
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="!no-underline "
                onClick={() => createRef.current?.showModal()}
                startIcon={<Plus size={16} />}
                variant="link"
              >
                新增
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex-grow overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={chatTopics}
              loading={isLoading}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
            />
          </div>
        </CardBody>
      </Card>
      <ChatTopicDeleteModal
        deleteConfirmRef={deleteConfirmRef}
        chatTopic={toBeDelete}
        onDelete={handleDelete}
      />
      <ChatTopicCreateModal
        control={createControl}
        createRef={createRef}
        onCreateChatTopic={handleCreateChatTopic}
      />
    </>
  );
}

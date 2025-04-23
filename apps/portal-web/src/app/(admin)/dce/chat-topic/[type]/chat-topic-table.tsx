"use client";

import { useMemo } from "react";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { Plus, X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { useChatTopic } from "@/app/(admin)/dce/chat-topic/[type]/use-chat-topic";
import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { getBaseInfoColumns, getTechInfoColumns } from "./chat-topic-columns";
import ChatTopicTab from "./chat-topic-tab";
import { DceChatTopicPage } from "./type";

export function ChatTopicTable() {
  const {
    type,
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
    tunedLlmOptions,
    createRef,
    isLoading,
    createControl,
    handleCreateChatTopic,
  } = useChatTopic();

  const columns = useMemo(() => {
    if (type === DceChatTopicPage.BASE_INFO) {
      return getBaseInfoColumns({
        handleUpdate: handleUpdateChatTopic,
        canDelete,
        onDelete: showDeleteConfirm,
      });
    }
    return getTechInfoColumns({
      handleUpdate: handleUpdateChatTopic,
      canDelete,
      onDelete: showDeleteConfirm,
      tunedLlmOptions,
    });
  }, [
    canDelete,
    handleUpdateChatTopic,
    showDeleteConfirm,
    tunedLlmOptions,
    type,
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
      <Modal backdrop ref={deleteConfirmRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            shape="circle"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">确认删除</ModalHeader>
        <ModalBody>
          您即将删除聊天主题 <b>{toBeDelete?.title}</b>。您确定要继续吗？
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button
              color="error"
              data-cy="delete-confirmation-cancel"
              size="sm"
            >
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-confirmation"
              onClick={handleDelete}
              size="sm"
            >
              删除
            </Button>
          </form>
        </ModalActions>
      </Modal>
      <Modal backdrop ref={createRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            shape="circle"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">创建聊天主题</ModalHeader>
        <ModalBody>
          <FormLayout>
            <FormContainer className="gap-8">
              <FormItem>
                <FormLabel htmlFor="title" title="聊天主题标题" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={createControl}
                  id="title"
                  name="title"
                  placeholder="聊天主题标题"
                  size="sm"
                />
              </FormItem>
            </FormContainer>
          </FormLayout>
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button
              color="error"
              data-cy="delete-confirmation-cancel"
              size="sm"
            >
              取消
            </Button>
          </form>
          <Button color="primary" onClick={handleCreateChatTopic} size="sm">
            确定
          </Button>
        </ModalActions>
      </Modal>
    </>
  );
}

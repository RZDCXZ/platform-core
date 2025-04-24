"use client";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { Button } from "@repo/ui/button";
import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";
import { MutableRefObject, RefObject } from "react";
import { Control } from "react-hook-form";
import { CreateChatTopicSchemaType } from "./schema";
import { ChatTopic } from "@/features/chat-topics";

export function ChatTopicDeleteModal({
  deleteConfirmRef,
  onDelete,
  chatTopic,
}: {
  deleteConfirmRef: MutableRefObject<HTMLDialogElement | null>;
  onDelete: () => Promise<void>;
  chatTopic?: ChatTopic;
}) {
  return (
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
        您即将删除聊天主题 <b>{chatTopic?.title}</b>。您确定要继续吗？
      </ModalBody>
      <ModalActions>
        <form method="dialog">
          <Button color="error" data-cy="delete-confirmation-cancel" size="sm">
            取消
          </Button>
        </form>
        <form method="dialog">
          <Button
            color="primary"
            data-cy="delete-confirmation"
            onClick={onDelete}
            size="sm"
          >
            删除
          </Button>
        </form>
      </ModalActions>
    </Modal>
  );
}

export function ChatTopicCreateModal({
  createRef,
  onCreateChatTopic,
  control,
}: {
  control: Control<CreateChatTopicSchemaType>;
  createRef: RefObject<HTMLDialogElement>;
  onCreateChatTopic: (e?: React.BaseSyntheticEvent) => Promise<void>;
}) {
  return (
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
                  control={control}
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
          <Button color="error" data-cy="delete-confirmation-cancel" size="sm">
            取消
          </Button>
        </form>
        <Button color="primary" onClick={onCreateChatTopic} size="sm">
          确定
        </Button>
      </ModalActions>
    </Modal>
  );
}

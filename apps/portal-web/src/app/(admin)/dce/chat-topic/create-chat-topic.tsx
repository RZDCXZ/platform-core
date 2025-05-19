"use client";

import { Loader2 } from "lucide-react";

import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";

import { useChatTopic } from "./use-chat-topic";

export function CreateChatTopicModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateChatTopic,
    isLoading,
  } = useChatTopic();

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent>
        <Form {...createForm}>
          <form onSubmit={handleCreateChatTopic}>
            <DialogHeader>
              <DialogTitle>创建聊天主题</DialogTitle>
              <FormInput
                name="title"
                control={createForm.control}
                placeholder="聊天主题标题"
              />
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  取消
                </Button>
              </DialogClose>
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
              >
                {isLoading ? <Loader2 className="mr-2 animate-spin" /> : null}
                确定
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

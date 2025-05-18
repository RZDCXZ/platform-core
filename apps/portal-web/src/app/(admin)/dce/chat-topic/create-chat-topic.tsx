"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { Loader2 } from "lucide-react";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useChatTopic } from "./use-chat-topic";

export function CreateChatTopicModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createControl,
    handleCreateChatTopic,
    isLoading,
  } = useChatTopic();

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent>
        <form onSubmit={handleCreateChatTopic}>
          <DialogHeader>
            <DialogTitle>创建聊天主题</DialogTitle>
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
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { type ChatTopic } from "@/features/chat-topics";
import { useToast } from "@/hooks/use-toast";

import { deleteChatTopicsAction } from "./action";

interface DeleteChatTopicModalProps {
  chatTopic?: ChatTopic;
  onClose: () => void;
}

export function DeleteChatTopicModal({
  chatTopic,
  onClose,
}: DeleteChatTopicModalProps) {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    if (chatTopic) {
      setIsLoading(true);
      try {
        const response = await deleteChatTopicsAction(chatTopic.id);
        if (response.success) {
          toaster.success("聊天主题删除成功");
          onClose();
        } else {
          toaster.error(response.message || "聊天主题删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <AlertDialog open={!!chatTopic}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            确认删除
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
          您即将删除聊天主题 <b>{chatTopic?.title}</b>。您确定要继续吗？
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleDelete}
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Check size={16} />
            )}
            确定
          </AlertDialogAction>
          <AlertDialogCancel
            onClick={onClose}
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          >
            <X className="size-4" />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

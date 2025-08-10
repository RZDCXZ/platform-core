"use client";

import dayjs from "@repo/ts-utils/dayjs";
import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

import { BatchProgressModal } from "@/components/batch-progress-modal";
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
import { ChatTopic } from "@/features/chat-topics";
import { ShelfStatus } from "@/features/common/shelf";

import {
  createAccessPolicyInChatTopics,
  deleteAccessPolicyInChatTopics,
} from "./action";
import { useChatTopic } from "./use-chat-topics";

interface BatchShelfDialogProps {
  open: boolean;
}

export function BatchShelfDialog({ open }: BatchShelfDialogProps) {
  const [loading, setLoading] = useState(false);
  const [showBatchProgressModal, setShowBatchProgressModal] = useState(false);

  const {
    operationType,
    characterName,
    chatTopics,
    characterId,
    setShowBatchShelfDialog,
    closeBatchOperation,
  } = useChatTopic();

  const operationName = operationType === ShelfStatus.LIST ? "上架" : "下架";
  const title = `角色${operationName}确认`;

  const description = `确认将该页聊天主题全部从角色 ${characterName} ${operationName}吗?`;

  // 批量操作执行函数
  const executeBatchOperation = () => {
    if (!chatTopics.length || !operationType) {
      return { items: [], processItem: async () => {} };
    }

    // 筛选需要处理的聊天主题
    const chatTopicsToProcess =
      operationType === ShelfStatus.LIST
        ? chatTopics.filter((chatTopic) => !chatTopic.accessPolicy)
        : chatTopics.filter((chatTopic) => chatTopic.accessPolicy);
    const baseTime = dayjs().unix();
    return {
      items: chatTopicsToProcess,
      processItem: async (item: unknown, index: number) => {
        const chatTopic = item as ChatTopic;
        if (operationType === ShelfStatus.LIST) {
          await createAccessPolicyInChatTopics(
            chatTopic,
            characterId,
            baseTime - index / 1000,
          );
        } else {
          await deleteAccessPolicyInChatTopics(chatTopic, characterId);
        }
      },
    };
  };

  const handleConfirm = async () => {
    try {
      setLoading(true);
      setShowBatchShelfDialog(false);
      setShowBatchProgressModal(true);
    } catch (error) {
      console.error("操作失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShowBatchShelfDialog(false);
  };

  const handleCancel = () => {
    if (!loading) {
      handleClose();
    }
  };

  const handleCloseBatchProgress = () => {
    setShowBatchProgressModal(false);
    closeBatchOperation();
  };

  return (
    <>
      <AlertDialog open={open}>
        <AlertDialogContent className="p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              {title}
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              {description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <AlertDialogAction
              className="rounded-lg"
              onClick={handleConfirm}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Check size={16} />
              )}
              确认
            </AlertDialogAction>
            <AlertDialogCancel
              className="rounded-lg"
              onClick={handleCancel}
              disabled={loading}
            >
              <X size={16} />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BatchProgressModal
        open={showBatchProgressModal}
        title={`${
          operationType === ShelfStatus.UNLIST ? "聊天主题下架" : "聊天主题上架"
        }进度`}
        onExecute={executeBatchOperation}
        onClose={handleCloseBatchProgress}
      />
    </>
  );
}

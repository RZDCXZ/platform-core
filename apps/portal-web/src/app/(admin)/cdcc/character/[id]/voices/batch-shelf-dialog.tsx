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
import { ShelfStatus } from "@/features/common/shelf";
import { Voice } from "@/features/voice";

import { createAccessPolicyInVoice, deleteAccessPolicyInVoice } from "./action";
import { useVoice } from "./use-voices";

interface BatchShelfDialogProps {
  open: boolean;
}

export function BatchShelfDialog({ open }: BatchShelfDialogProps) {
  const [loading, setLoading] = useState(false);
  const [showBatchProgressModal, setShowBatchProgressModal] = useState(false);

  const {
    operationType,
    characterName,
    voices,
    characterId,
    setShowBatchShelfDialog,
    closeBatchOperation,
  } = useVoice();

  const operationName = operationType === ShelfStatus.LIST ? "上架" : "下架";
  const title = `角色${operationName}确认`;

  const description = `确认将该页声音全部从角色 ${characterName} ${operationName}吗?`;

  // 批量操作执行函数
  const executeBatchOperation = () => {
    if (!voices.length || !operationType) {
      return { items: [], processItem: async () => {} };
    }

    // 筛选需要处理的声音
    const voicesToProcess =
      operationType === ShelfStatus.LIST
        ? voices.filter((voice) => !voice.accessPolicy)
        : voices.filter((voice) => voice.accessPolicy);
    const baseTime = dayjs().unix();
    return {
      items: voicesToProcess,
      processItem: async (item: unknown, index: number) => {
        const voice = item as Voice;
        if (operationType === ShelfStatus.LIST) {
          await createAccessPolicyInVoice(
            voice,
            characterId,
            baseTime - index / 1000,
          );
        } else {
          await deleteAccessPolicyInVoice(voice, characterId);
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
          operationType === ShelfStatus.UNLIST ? "声音下架" : "声音上架"
        }进度`}
        onExecute={executeBatchOperation}
        onClose={handleCloseBatchProgress}
      />
    </>
  );
}

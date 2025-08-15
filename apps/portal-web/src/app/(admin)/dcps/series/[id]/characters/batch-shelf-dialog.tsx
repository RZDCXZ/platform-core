"use client";

import dayjs from "@repo/ts-utils/dayjs";
import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

import {
  createAccessPolicyInSeries,
  deleteAccessPolicyInSeries,
} from "@/app/(admin)/dcps/series/[id]/characters/action.ts";
import { BatchProgress } from "@/components/batch-executor";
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
import { type Character } from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";

import { useCharactersInSeries } from "./use-characters";

interface BatchShelfDialogProps {
  open: boolean;
}

export function BatchShelfDialog({ open }: BatchShelfDialogProps) {
  const [loading, setLoading] = useState(false);
  const [showBatchProgress, setShowBatchProgress] = useState(false);

  const {
    seriesName,
    characters,
    seriesId,
    seriesNo,
    operationType,
    setShowBatchShelfDialog,
    closeBatchOperation,
  } = useCharactersInSeries();

  const operationName = operationType === ShelfStatus.LIST ? "上架" : "下架";
  const title = `角色${operationName}确认`;
  const description = `确认将该页角色全部从设备系列 ${seriesName} ${operationName}吗?`;
  // 固定基准时间，确保批量操作中的时间戳稳定
  const baseTime = dayjs().unix();

  // 筛选需要处理的角色
  const charactersToProcess = operationType
    ? operationType === ShelfStatus.LIST
      ? characters.filter((character) => !character.accessPolicy)
      : characters.filter((character) => character.accessPolicy)
    : [];

  const handleConfirm = async () => {
    setLoading(true);
    setShowBatchShelfDialog(false);
    setShowBatchProgress(true);
    setLoading(false);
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
    setShowBatchProgress(false);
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

      <BatchProgress
        open={showBatchProgress}
        title={`${
          operationType === ShelfStatus.UNLIST ? "角色下架" : "角色上架"
        }进度`}
        onClose={handleCloseBatchProgress}
        items={charactersToProcess}
        execute={async (character: Character, index: number) => {
          if (operationType === ShelfStatus.LIST) {
            return await createAccessPolicyInSeries(
              character,
              seriesId,
              seriesNo,
              baseTime - index / 1000,
            );
          } else {
            return await deleteAccessPolicyInSeries(character, seriesId);
          }
        }}
        concurrency={5}
        showCancelButton={false}
      />
    </>
  );
}

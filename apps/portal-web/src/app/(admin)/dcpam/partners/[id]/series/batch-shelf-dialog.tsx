"use client";

import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

import {
  createResourcePolicyAction,
  deleteResourcePolicyAction,
} from "@/app/(admin)/dcpam/partners/[id]/series/action";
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
import { ShelfStatus } from "@/features/common/shelf";
import { type DeviceSeries } from "@/features/device-series";

import { useSeries } from "./use-series";

interface BatchShelfDialogProps {
  open: boolean;
}

export function BatchShelfDialog({ open }: BatchShelfDialogProps) {
  const [loading, setLoading] = useState(false);
  const [showBatchProgress, setShowBatchProgress] = useState(false);

  const {
    scope,
    partnerId,
    deviceSeries,
    operationType,
    setShowBatchShelfDialog,
    closeBatchOperation,
  } = useSeries();

  const operationName = operationType === ShelfStatus.LIST ? "上架" : "下架";
  const title = `设备系列${operationName}确认`;
  const description = `确认将该页设备系列全部从企业 ${scope} ${operationName}吗?`;

  // 筛选需要处理的设备系列
  const deviceSeriesToProcess = operationType
    ? operationType === ShelfStatus.LIST
      ? deviceSeries.filter((series) => !series.resourcePolicy)
      : deviceSeries.filter((series) => series.resourcePolicy)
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
          operationType === ShelfStatus.UNLIST ? "设备系列下架" : "设备系列上架"
        }进度`}
        onClose={handleCloseBatchProgress}
        items={deviceSeriesToProcess}
        execute={async (series: DeviceSeries, index: number) => {
          if (operationType === ShelfStatus.LIST) {
            return await createResourcePolicyAction(series, partnerId, index);
          } else {
            return await deleteResourcePolicyAction(series, partnerId);
          }
        }}
        concurrency={5}
        showCancelButton={false}
      />
    </>
  );
}

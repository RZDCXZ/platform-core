"use client";

import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

import {
  createResourcePolicyAction,
  deleteResourcePolicyAction,
} from "@/app/(admin)/dcpam/partners/[id]/series/action";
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

import { useSeries } from "./use-series";

interface ShelfDialogProps {
  open: boolean;
}

export function ShelfDialog({ open }: ShelfDialogProps) {
  const [loading, setLoading] = useState(false);

  const {
    scope,
    partnerId,
    shelfDeviceSeries,
    operationType,
    setShowShelfDialog,
    setShelfDeviceSeries,
    setOperationType,
  } = useSeries();

  const operationName = operationType === ShelfStatus.LIST ? "上架" : "下架";
  const title = `设备系列${operationName}确认`;

  const description =
    operationType === ShelfStatus.LIST
      ? `确认将 ${shelfDeviceSeries?.seriesName} 这个设备系列上架至企业 ${scope} 吗?`
      : `确认将 ${shelfDeviceSeries?.seriesName} 这个设备系列从企业 ${scope} 下架吗?`;

  const handleConfirm = async () => {
    if (!shelfDeviceSeries || !operationType) {
      return;
    }

    try {
      setLoading(true);

      if (operationType === ShelfStatus.LIST) {
        await createResourcePolicyAction(shelfDeviceSeries, partnerId);
      } else {
        await deleteResourcePolicyAction(shelfDeviceSeries, partnerId);
      }

      handleClose();
    } catch (error) {
      console.error("操作失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShowShelfDialog(false);
    setShelfDeviceSeries(undefined);
    setOperationType(undefined);
  };

  const handleCancel = () => {
    if (!loading) {
      handleClose();
    }
  };

  return (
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
  );
}

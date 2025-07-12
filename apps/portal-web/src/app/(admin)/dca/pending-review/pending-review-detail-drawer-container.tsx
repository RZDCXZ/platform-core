"use client";

import { useState } from "react";
import { toast } from "sonner";

import { DcaDetailDrawer } from "@/app/(admin)/dca/dca-detail-drawer";
import { type DigitalContentDraftStatus } from "@/features/digital-content-draft";

import { updateDigitalContentDraftStatusAction } from "./action";
import { usePendingReview } from "./use-pending-review";

export function PendingReviewDetailDrawerContainer() {
  const {
    detailDrawerOpen,
    selectedDigitalContentDraft,
    handleCloseDetailDrawer,
  } = usePendingReview();

  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      setIsUpdating(true);
      await updateDigitalContentDraftStatusAction(
        id,
        status as DigitalContentDraftStatus,
      );
      toast.success("状态更新成功");
    } catch (error) {
      toast.error("状态更新失败");
      console.error("Failed to update status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <DcaDetailDrawer
      open={detailDrawerOpen}
      onOpenChange={handleCloseDetailDrawer}
      data={selectedDigitalContentDraft}
      onStatusChange={handleStatusChange}
      isUpdating={isUpdating}
    />
  );
}

"use client";

import { DcaDetailDrawer } from "@/app/(admin)/dca/dca-detail-drawer";

import { usePendingReview } from "./use-pending-review";

export function PendingReviewDetailDrawerContainer() {
  const {
    detailDrawerOpen,
    selectedDigitalContentDraft,
    handleCloseDetailDrawer,
  } = usePendingReview();

  return (
    <DcaDetailDrawer
      open={detailDrawerOpen}
      onOpenChange={handleCloseDetailDrawer}
      data={selectedDigitalContentDraft}
    />
  );
}

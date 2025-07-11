"use client";

import { DcaDetailDrawer } from "@/app/(admin)/dca/dca-detail-drawer";

import { useDigitalContentDraft } from "./use-digital-content-draft";

export function DcaDetailDrawerContainer() {
  const {
    detailDrawerOpen,
    selectedDigitalContentDraft,
    handleCloseDetailDrawer,
  } = useDigitalContentDraft();

  return (
    <DcaDetailDrawer
      open={detailDrawerOpen}
      onOpenChange={handleCloseDetailDrawer}
      data={selectedDigitalContentDraft}
    />
  );
}

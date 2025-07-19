"use client";

import { UpdateDigitalContentDraftAnnotation } from "@/app/(admin)/dca/components/update-digital-content-draft-annotation";

import { usePendingReview } from "./use-pending-review";

export function PendingReviewUpdateAnnotation() {
  const {
    annotationModalOpen,
    isLoading,
    editForm,
    handleEditAnnotation,
    setAnnotationModalOpen,
  } = usePendingReview();

  return (
    <UpdateDigitalContentDraftAnnotation
      open={annotationModalOpen}
      setOpen={setAnnotationModalOpen}
      isLoading={isLoading}
      editForm={editForm}
      title="备注"
      handleEditAnnotation={handleEditAnnotation}
    />
  );
}

"use client";

import { UpdateDigitalContentDraftAnnotation } from "@/app/(admin)/dca/components/update-digital-content-draft-annotation";

import { useDigitalContentDraft } from "./use-digital-content-draft";
export function DcaUpdateAnnotation() {
  const {
    annotationModalOpen,
    isLoading,
    editForm,
    handleEditAnnotation,
    setAnnotationModalOpen,
  } = useDigitalContentDraft();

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

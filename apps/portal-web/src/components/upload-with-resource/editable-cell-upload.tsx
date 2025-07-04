"use client";

import { Package } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import {
  EditableCellUpload,
  type EditableCellUploadProps,
} from "@/components/data-table";
import { type UploadMediaCustomAction } from "@/components/file-upload/types";
import { type PresetLabelKey } from "@/features/resource-label";

import { ResourceSelectModal } from "./resource-select-modal";

import type { ResourceSelectType } from "./resource-select-modal";

interface EditableCellUploadWithResourceProps extends EditableCellUploadProps {
  allowedResourceTypes?: ResourceSelectType[];
  presetLabelKeys?: PresetLabelKey[];
  uploadInputClassName?: string;
  uploadItemClassName?: string;
  uploadItemPreviewClassName?: string;
  syncResource?: boolean;
}

export function EditableCellUploadWithResource({
  allowedResourceTypes,
  presetLabelKeys,
  uploadInputClassName,
  uploadItemClassName,
  uploadItemPreviewClassName,
  syncResource = false,
  ...rest
}: EditableCellUploadWithResourceProps) {
  const onSelectedRef = useRef<((url: string) => void) | undefined>(undefined);
  const [showResourceSelectModal, setShowResourceSelectModal] =
    useState<boolean>(false);

  const customActions: UploadMediaCustomAction[] = useMemo(
    () => [
      {
        label: "资源库",
        icon: <Package size={18} />,
        onClick: (appendToList) => {
          setShowResourceSelectModal(true);
          // ✅ 设置 ref 值，不受重新渲染影响
          onSelectedRef.current = (url: string) => {
            appendToList?.([url]);
          };
        },
      },
    ],
    [],
  );

  return (
    <>
      <EditableCellUpload
        {...rest}
        editorProps={{
          ...rest.editorProps,
          uploadMediaCustomActions: customActions,
          hashFile: true,
          dir: rest.editorProps?.dir ?? `portal/${rest.columnId}`,
          syncResource,
          labelKeys: presetLabelKeys,
        }}
        uploadInputClassName={uploadInputClassName}
        uploadItemClassName={uploadItemClassName}
        uploadItemPreviewClassName={uploadItemPreviewClassName}
      />
      {showResourceSelectModal ? (
        <ResourceSelectModal
          allowedTypes={allowedResourceTypes}
          presetLabelKeys={presetLabelKeys}
          onClose={() => {
            setShowResourceSelectModal(false);
          }}
          onSelcted={(url) => {
            setShowResourceSelectModal(false);
            onSelectedRef.current?.(url);
          }}
          open={showResourceSelectModal}
        />
      ) : null}
    </>
  );
}

"use client";

import { FileType2, Package } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import {
  EditableCellUpload,
  type EditableCellUploadProps,
} from "@/components/data-table";
import { type UploadMediaCustomAction } from "@/components/file-upload/types";
import { type PresetLabelKey } from "@/features/resource-label";

import { ResourceInfoEditModal } from "./resource-info-edit-modal";
import { ResourceSelectModal } from "./resource-select-modal";

import type { ResourceSelectType } from "./resource-select-modal";

interface EditableCellUploadWithResourceProps extends EditableCellUploadProps {
  allowedResourceTypes?: ResourceSelectType[];
  presetLabelKeys?: PresetLabelKey[];
  uploadInputClassName?: string;
  uploadItemClassName?: string;
  uploadItemPreviewClassName?: string;
  onlySync?: boolean; // 是否只同步到资源库
}

export function EditableCellUploadWithResource({
  allowedResourceTypes,
  presetLabelKeys,
  uploadInputClassName,
  uploadItemClassName,
  uploadItemPreviewClassName,
  onlySync = true,
  ...rest
}: EditableCellUploadWithResourceProps) {
  const onSelectedRef = useRef<((url: string) => void) | undefined>(undefined);
  const [showResourceSelectModal, setShowResourceSelectModal] =
    useState<boolean>(false);
  const [showResourceInfoModal, setShowResourceInfoModal] =
    useState<boolean>(false);
  const isEmpty = rest.editorProps?.defaultFiles?.length === 0;

  const customActions: UploadMediaCustomAction[] = useMemo(
    () =>
      (
        [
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
          !isEmpty && {
            label: "信息",
            icon: <FileType2 size={18} />,
            onClick: () => {
              setShowResourceInfoModal(true);
            },
          },
        ] as UploadMediaCustomAction[]
      ).filter(Boolean),
    [isEmpty],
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
            onSelectedRef.current?.(url);
          }}
          open={showResourceSelectModal}
        />
      ) : null}
      {showResourceInfoModal ? (
        <ResourceInfoEditModal
          onClose={() => {
            setShowResourceInfoModal(false);
          }}
          open={showResourceInfoModal}
          defaultValues={{
            url: !rest.editorProps?.defaultFiles?.[0]
              ? ""
              : typeof rest.editorProps.defaultFiles[0] === "string"
                ? rest.editorProps.defaultFiles[0]
                : rest.editorProps.defaultFiles[0].url,
          }}
          presetLabelKeys={presetLabelKeys}
          onlySync={onlySync}
        />
      ) : null}
    </>
  );
}

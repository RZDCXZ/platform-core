"use client";

import {
  EditableCellUpload,
  type TableType,
  type EditableCellUploadProps,
} from "@repo/ui/data-table";
import { Package } from "@repo/ui/icons";
import { useRef, useState } from "react";

import { type PresetLabelKey } from "@/features/resource-label";

import { ResourceSelectModal } from "./resource-select-modal";

import type { ResourceSelectType } from "./resource-select-modal";

interface EditableCellUploadWithResourceProps extends EditableCellUploadProps {
  allowedResourceTypes?: ResourceSelectType[];
  table: TableType;
  presetLabelKeys?: PresetLabelKey[];
}

export function EditableCellUploadWithResource({
  allowedResourceTypes,
  presetLabelKeys,
  ...rest
}: EditableCellUploadWithResourceProps) {
  const onSelectedRef = useRef<((url: string) => void) | undefined>(undefined);
  const [showResourceSelectModal, setShowResourceSelectModal] =
    useState<boolean>(false);
  return (
    <>
      <EditableCellUpload
        {...rest}
        editorProps={{
          ...rest.editorProps,
          uploadMediaCustomActions: [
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
        }}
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
    </>
  );
}

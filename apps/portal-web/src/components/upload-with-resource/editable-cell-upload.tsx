"use client";

import { useState } from "react";

import {
  EditableCellUpload,
  type EditableCellUploadProps,
} from "@/components/data-table";
import type { PluginContext } from "@/components/file-upload/types";
import {
  ResourcePicker,
  ResourceSelectType,
} from "@/components/reource-uploader/resource-picker";
import { type PresetLabelKey } from "@/features/resource-label";

import { useResourcePlugin } from "./use-resource-plugin";

interface EditableCellUploadWithResourceProps extends EditableCellUploadProps {
  allowedResourceTypes?: ResourceSelectType[];
  presetLabelKeys?: PresetLabelKey[];
  uploadInputClassName?: string;
  uploadItemClassName?: string;
  uploadItemPreviewClassName?: string;
  syncResource?: boolean;
  iconClassName?: string;
  overlayClassName?: string;
  showResourceSelect?: boolean;
}

export function EditableCellUploadWithResource({
  allowedResourceTypes,
  presetLabelKeys,
  uploadInputClassName,
  uploadItemClassName,
  uploadItemPreviewClassName,
  syncResource = false,
  iconClassName,
  overlayClassName,
  showResourceSelect = true,
  ...rest
}: EditableCellUploadWithResourceProps) {
  const [showResourceSelectModal, setShowResourceSelectModal] =
    useState<boolean>(false);
  const [currentContext, setCurrentContext] = useState<PluginContext | null>(
    null,
  );

  const resourcePlugin = useResourcePlugin({
    onShowResourceModal: (context) => {
      setCurrentContext(context);
      setShowResourceSelectModal(true);
    },
    syncResource,
    presetLabelKeys,
    showResourceSelect,
  });

  return (
    <>
      <EditableCellUpload
        {...rest}
        editorProps={{
          ...rest.editorProps,
          plugins: [resourcePlugin],
          hashFile: true,
          dir: rest.editorProps?.dir ?? `portal/${rest.columnId}`,
        }}
        uploadInputClassName={uploadInputClassName}
        uploadItemClassName={uploadItemClassName}
        uploadItemPreviewClassName={uploadItemPreviewClassName}
        iconClassName={iconClassName}
        overlayClassName={overlayClassName}
      />
      {showResourceSelectModal ? (
        <ResourcePicker
          allowedTypes={allowedResourceTypes}
          presetLabelKeys={presetLabelKeys}
          onClose={() => {
            setShowResourceSelectModal(false);
          }}
          onSelcted={(url) => {
            setShowResourceSelectModal(false);
            if (currentContext) {
              currentContext.appendFiles([url]);
            }
          }}
          open={showResourceSelectModal}
        />
      ) : null}
    </>
  );
}

"use client";

import { useState } from "react";

import { type PluginContext } from "@/components/file-upload/types";
import { FormUpload, type FormUploadProps } from "@/components/forms/upload";
import {
  ResourcePicker,
  ResourceSelectType,
} from "@/components/reource-uploader/resource-picker";
import { MediaAssets } from "@/features/common/media-asset";
import { type PresetLabelKey } from "@/features/resource-label";

import { type MediaAssetResourceType } from "./media-assets-edit-cell";
import { ResourceInfoEditModal } from "./resource-info-edit-modal";
import { type ResourceInfoEditSchemaType } from "./schema";
import { useResourcePlugin } from "./use-resource-plugin";

import type { FieldValues } from "react-hook-form";

type FormUploadWithResourceProps<T extends FieldValues> = Omit<
  FormUploadProps<T>,
  "uploadMediaCustomActions" | "plugins"
> & {
  allowedResourceTypes?: ResourceSelectType[];
  presetLabelKeys?: PresetLabelKey[];
  onSyncResourceInfo?: (data: ResourceInfoEditSchemaType) => void;
  showInfoEdit?: boolean;
  showResourceSelect?: boolean;
  syncResource?: boolean;
};

export function FormUploadWithResource<T extends FieldValues>({
  allowedResourceTypes,
  presetLabelKeys,
  onSyncResourceInfo,
  showInfoEdit = false,
  showResourceSelect = true,
  syncResource = false,
  ...rest
}: FormUploadWithResourceProps<T>) {
  const { control, name } = rest;
  const [fileName, setFileName] = useState<string>("");
  const [showMediaAssetsInfoModal, setShowMediaAssetsInfoModal] =
    useState(false);
  const [showResourceSelectModal, setShowResourceSelectModal] = useState(false);
  const [currentContext, setCurrentContext] = useState<PluginContext | null>(
    null,
  );

  const [field, assetType] = name.split(".") as [
    string,
    MediaAssetResourceType,
  ];
  const formValues = control?._formValues;

  const defaultResourceInfo: Partial<ResourceInfoEditSchemaType> = {
    settings: (formValues?.[field] as MediaAssets)[assetType]?.settings,
    mimeType: (formValues?.[field] as MediaAssets)[assetType]?.mimeType,
    url: (formValues?.[field] as MediaAssets)[assetType]?.url,
    name: fileName,
  };

  const resourcePlugin = useResourcePlugin({
    onShowResourceModal: (context) => {
      setCurrentContext(context);
      setShowResourceSelectModal(true);
    },
    onShowInfoModal: () => {
      setShowMediaAssetsInfoModal(true);
    },
    showInfoEdit,
    showResourceSelect,
    syncResource,
    presetLabelKeys,
  });

  return (
    <>
      <FormUpload
        {...rest}
        plugins={[resourcePlugin]}
        hashFile={true}
        onUploadResult={async (files) => {
          rest.onUploadResult?.(files);
          if (files.length) {
            setFileName(files[0].name || "");
          }
        }}
        onDelete={() => {
          setFileName("");
        }}
      />

      {showResourceSelectModal && (
        <ResourcePicker
          allowedTypes={allowedResourceTypes}
          presetLabelKeys={presetLabelKeys}
          currentType={assetType}
          open={showResourceSelectModal}
          onClose={() => {
            setShowResourceSelectModal(false);
            setCurrentContext(null);
          }}
          onSelcted={async (url) => {
            setShowResourceSelectModal(false);
            await currentContext?.appendFiles([url]);
            setCurrentContext(null);
          }}
        />
      )}

      {showMediaAssetsInfoModal && showInfoEdit && (
        <ResourceInfoEditModal
          onClose={() => setShowMediaAssetsInfoModal(false)}
          open={showMediaAssetsInfoModal}
          onSubmit={(data: ResourceInfoEditSchemaType) =>
            onSyncResourceInfo?.(data)
          }
          defaultValues={defaultResourceInfo}
        />
      )}
    </>
  );
}

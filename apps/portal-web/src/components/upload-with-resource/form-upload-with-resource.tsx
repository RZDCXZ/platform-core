"use client";

import { FileType2, Package } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { type UploadMediaCustomAction } from "@/components/file-upload/types";
import { FormUpload, type FormUploadProps } from "@/components/forms/upload";
import { type MediaAssets } from "@/features/character";
import { type PresetLabelKey } from "@/features/resource-label";

import { type MediaAssetResourceType } from "./media-assets-edit-cell";
import { ResourceInfoEditModal } from "./resource-info-edit-modal";
import { ResourceSelectModal } from "./resource-select-modal";
import { type ResourceInfoEditSchemaType } from "./schema";

import type { FieldValues } from "react-hook-form";
// eslint-disable-next-line import/order -- disable rule for next line
import type { ResourceSelectType } from "./resource-select-modal";

type FormUploadWithResourceProps<T extends FieldValues> = Omit<
  FormUploadProps<T>,
  "uploadMediaCustomActions"
> & {
  allowedResourceTypes?: ResourceSelectType[];
  presetLabelKeys?: PresetLabelKey[];
  onSyncResourceInfo?: (data: ResourceInfoEditSchemaType) => void;
  showInfoEdit?: boolean; // 是否显示信息编辑功能，默认为false
};

export function FormUploadWithResource<T extends FieldValues>({
  allowedResourceTypes,
  presetLabelKeys,
  onSyncResourceInfo,
  showInfoEdit = false,
  ...rest
}: FormUploadWithResourceProps<T>) {
  const { control, name } = rest;
  const [fileName, setFileName] = useState<string>("");
  const [isEmpty, setIsEmpty] = useState<boolean>(
    !rest.defaultFiles || rest.defaultFiles.length === 0,
  );
  const onSelectedRef = useRef<((url: string) => void) | undefined>(undefined);
  const [showResourceSelectModal, setShowResourceSelectModal] =
    useState<boolean>(false);
  const [showMediaAssetsInfoModal, setShowMediaAssetsInfoModal] =
    useState<boolean>(false);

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
          !isEmpty &&
            showInfoEdit && {
              label: "信息",
              icon: <FileType2 size={18} />,
              onClick: () => {
                setShowMediaAssetsInfoModal(true);
              },
            },
        ] as UploadMediaCustomAction[]
      ).filter(Boolean),
    [isEmpty, showInfoEdit],
  );

  return (
    <>
      <FormUpload
        {...rest}
        syncResource
        labelKeys={presetLabelKeys}
        onUploadResult={(files) => {
          rest.onUploadResult?.(files);
          if (files.length) {
            setIsEmpty(false);
            setFileName(files[0].name || "");
          }
        }}
        onDelete={() => {
          setIsEmpty(true);
        }}
        uploadMediaCustomActions={customActions}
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
          currentType={assetType}
        />
      ) : null}
      {showMediaAssetsInfoModal && showInfoEdit ? (
        <ResourceInfoEditModal
          onClose={() => {
            setShowMediaAssetsInfoModal(false);
          }}
          open={showMediaAssetsInfoModal}
          onSubmit={(data: ResourceInfoEditSchemaType) =>
            onSyncResourceInfo?.(data)
          }
          defaultValues={defaultResourceInfo}
        />
      ) : null}
    </>
  );
}

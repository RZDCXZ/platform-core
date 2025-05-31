"use client";

import { FormUpload, type FormUploadProps } from "@repo/ui/forms";
import { FileType2, Package } from "@repo/ui/icons";
import { type UploadMediaCustomAction } from "node_modules/@repo/ui/src/components/file-upload/types";
import { useMemo, useRef, useState } from "react";

import { type MediaAssets } from "@/features/character";
import { type PresetLabelKey } from "@/features/resource-label";

import { type MediaAssetResourceType } from "./media-assets-edit-cell";
import { ResourceInfoEditModal } from "./resource-info-edit-modal";
import { ResourceSelectModal } from "./resource-select-modal";
import { type ResourceInfoEditSchemaType } from "./schema";

import type { FieldPath, FieldValues } from "react-hook-form";
// eslint-disable-next-line import/order -- disable rule for this file
import type { ResourceSelectType } from "./resource-select-modal";

type FormUploadWithResourceProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<FormUploadProps<TFieldValues, TName>, "uploadMediaCustomActions"> & {
  allowedResourceTypes?: ResourceSelectType[];
  presetLabelKeys?: PresetLabelKey[];
  onSyncResourceInfo?: (data: ResourceInfoEditSchemaType) => void;
  onlySync?: boolean; // 是否只同步到资源库
};

export function FormUploadWithResource<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  allowedResourceTypes,
  presetLabelKeys,
  onSyncResourceInfo,
  onlySync = true,
  ...rest
}: FormUploadWithResourceProps<TFieldValues, TName>) {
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
  const formValues = control._formValues;
  const defaultResourceInfo: Partial<ResourceInfoEditSchemaType> = {
    settings: (formValues[field] as MediaAssets)[assetType]?.settings,
    mimeType: (formValues[field] as MediaAssets)[assetType]?.mimeType,
    url: (formValues[field] as MediaAssets)[assetType]?.url,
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
          !isEmpty && {
            label: "信息",
            icon: <FileType2 size={18} />,
            onClick: () => {
              setShowMediaAssetsInfoModal(true);
            },
          },
        ] as UploadMediaCustomAction[]
      ).filter(Boolean),
    [isEmpty],
  );

  return (
    <>
      <FormUpload
        {...rest}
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
            onSelectedRef.current?.(url);
          }}
          open={showResourceSelectModal}
        />
      ) : null}
      {showMediaAssetsInfoModal ? (
        <ResourceInfoEditModal
          onClose={() => {
            setShowMediaAssetsInfoModal(false);
          }}
          open={showMediaAssetsInfoModal}
          onSubmit={(data: ResourceInfoEditSchemaType) =>
            onSyncResourceInfo?.(data)
          }
          presetLabelKeys={presetLabelKeys}
          defaultValues={defaultResourceInfo}
          onlySync={onlySync}
        />
      ) : null}
    </>
  );
}

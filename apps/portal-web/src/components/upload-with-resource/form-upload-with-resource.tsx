"use client";

import { FormUpload, type FormUploadProps } from "@repo/ui/forms";
import { Package } from "@repo/ui/icons";
import { useRef, useState } from "react";
import { type FieldPath, type FieldValues } from "react-hook-form";

import { type PresetLabelKey } from "@/features/resource-label";

import { ResourceSelectModal } from "./resource-select-modal";

import type { ResourceSelectType } from "./resource-select-modal";

type FormUploadWithResourceProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<FormUploadProps<TFieldValues, TName>, "uploadMediaCustomActions"> & {
  allowedResourceTypes?: ResourceSelectType[];
  presetLabelKeys?: PresetLabelKey[];
};

export function FormUploadWithResource<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  allowedResourceTypes,
  presetLabelKeys,
  ...rest
}: FormUploadWithResourceProps<TFieldValues, TName>) {
  const onSelectedRef = useRef<((url: string) => void) | undefined>(undefined);
  const [showResourceSelectModal, setShowResourceSelectModal] =
    useState<boolean>(false);

  return (
    <>
      <FormUpload
        {...rest}
        uploadMediaCustomActions={[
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
        ]}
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

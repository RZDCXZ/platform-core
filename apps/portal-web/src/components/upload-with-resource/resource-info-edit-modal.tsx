"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@repo/ui/button";
import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect } from "@repo/ui/forms";
import { X } from "@repo/ui/icons";
import { LoadingOverlay } from "@repo/ui/loading";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { FormContainer, FormItem } from "src/components/edit-form";

import {
  getResourceByKey,
  listPresetResourceLabelByPartner,
  upsertResouce,
} from "@/app/(admin)/action";
import {
  type PresetLabelKey,
  type ResourceLabel,
} from "@/features/resource-label";
import { getUploadMetadata } from "@/lib/metadata";

import {
  resourceInfoEditSchema,
  type ResourceInfoEditSchemaType,
} from "./schema";

export function ResourceInfoEditModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  presetLabelKeys = [],
  onlySync = true,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit?: (data: Partial<ResourceInfoEditSchemaType>) => void;
  defaultValues?: Partial<ResourceInfoEditSchemaType>;
  presetLabelKeys?: PresetLabelKey[];
  onlySync?: boolean; // 是否只同步到资源库
}) {
  const [loading, setLoading] = useState<boolean>(true);
  const modalRef = useRef<HTMLDialogElement | null>(null);
  const [labels, setLabels] = useState<ResourceLabel[]>([]);
  const [labelOptions, setLabelOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const { control, setValue, handleSubmit } =
    useForm<ResourceInfoEditSchemaType>({
      resolver: zodResolver(resourceInfoEditSchema),
      defaultValues: {
        settings: defaultValues?.settings,
        mimeType: defaultValues?.mimeType,
        name: defaultValues?.name,
      },
    });

  const setResourceInfo = useCallback(
    async (url: string) => {
      const metadataResponse = await getUploadMetadata(url);
      const key = metadataResponse?.Metadata?.md5;
      if (!key) {
        setLoading(false);
        return;
      }
      const resourceResponse = await getResourceByKey(key);
      const resource = resourceResponse.data;
      if (resource) {
        setValue("name", resource.name);
        setValue("key", resource.key);
        setValue(
          "labelIds",
          resource.labels?.map((item) => item.id),
        );
        setValue("settings", resource.settings);
        setValue("mimeType", resource.contentType);
        setLoading(false);
        return;
      }

      setValue("key", key);
      setValue(
        "labelIds",
        labels
          .filter((label) =>
            (presetLabelKeys as string[]).includes(label.key ?? ""),
          )
          .map((item) => item.id),
      );
      setValue(
        "mimeType",
        defaultValues?.mimeType ??
          (metadataResponse.ContentType as string | undefined),
      );
      setLoading(false);
    },
    [setValue, labels, defaultValues?.mimeType, presetLabelKeys],
  );

  useEffect(() => {
    if (open) {
      modalRef.current?.showModal();
      if (defaultValues?.url) {
        void setResourceInfo(defaultValues.url);
      }
    } else {
      modalRef.current?.close();
    }
  }, [open, defaultValues, setResourceInfo]);

  useEffect(() => {
    const fetchLabels = async () => {
      const res = await listPresetResourceLabelByPartner(presetLabelKeys);
      const options = res.data?.map((label) => ({
        label: label.name,
        value: label.id,
      }));
      setLabelOptions(options || []);
      setLabels(res.data ?? []);
    };
    void fetchLabels();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 解决 presetLabelKeys 引用变化导致无限渲染的问题
  }, [JSON.stringify(presetLabelKeys)]);

  const handleClick = handleSubmit(async (data) => {
    const { name, key = "", labelIds, allowSync, ...rest } = data;
    if (allowSync) {
      await upsertResouce(key, {
        name,
        labelIds,
        url: defaultValues?.url,
        contentType: rest.mimeType,
        settings: rest.settings,
      });
    }
    onSubmit?.(rest);
    onClose();
  });

  return (
    <Modal className="!w-2/3 !max-w-3xl" onClose={onClose} ref={modalRef}>
      <Button
        aria-label="Close modal"
        className="ui-absolute ui-right-2 ui-top-2"
        color="ghost"
        shape="circle"
        size="sm"
        onClick={onClose}
      >
        <X className="ui-h-4" />
      </Button>

      <ModalHeader className="!ui-text-base -ui-mt-2">
        完善该文件信息
      </ModalHeader>

      <ModalBody>
        <LoadingOverlay
          className="w-full"
          isLoading={loading}
          overlayClassName="!bg-white/50"
        >
          <FormContainer className="gap-8">
            <FormItem>
              <FormLabel htmlFor="name" title="资源名" />
              <FormInput
                className="w-full !border-0 focus:!outline-0"
                control={control}
                id="name"
                name="name"
                placeholder="请输入"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="key" title="资源 Key" />
              <FormInput
                className="w-full !border-0 focus:!outline-0"
                control={control}
                id="key"
                name="key"
                placeholder="请输入"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="labelIds" title="标签" />
              <FormSelect
                className="w-full !border-0 focus:!outline-0"
                control={control}
                id="labelIds"
                name="labelIds"
                placeholder="请选择"
                size="sm"
                isMulti
                options={labelOptions}
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="mimeType" title="文件类型" />
              <FormInput
                className="w-full !border-0 focus:!outline-0"
                control={control}
                id="mimeType"
                name="mimeType"
                placeholder="请输入"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="settings" title="settings" />
              <FormInput
                className="w-full !border-0 focus:!outline-0"
                control={control}
                id="settings"
                name="settings"
                placeholder="请输入"
                size="sm"
              />
            </FormItem>
          </FormContainer>
        </LoadingOverlay>
      </ModalBody>
      <ModalActions>
        <Button
          color="primary"
          size="sm"
          type="button"
          onClick={() => {
            setValue("allowSync", true);
            void handleClick();
          }}
        >
          确定并同步到资源库
        </Button>
        {!onlySync ? (
          <Button
            color="primary"
            size="sm"
            type="button"
            onClick={() => {
              setValue("allowSync", false);
              void handleClick();
            }}
          >
            确定
          </Button>
        ) : null}

        <Button color="error" size="sm" onClick={onClose}>
          取消
        </Button>
      </ModalActions>
    </Modal>
  );
}

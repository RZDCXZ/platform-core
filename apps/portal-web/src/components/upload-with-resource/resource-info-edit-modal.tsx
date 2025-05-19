"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect } from "@repo/ui/forms";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { FormContainer, FormItem } from "src/components/edit-form";

import {
  getResourceByKey,
  listPresetResourceLabelByPartner,
  listResourceLabelsByPartner,
  upsertResouce,
} from "@/app/(admin)/action";
import { LoadingOverlay } from "@/components/loading";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type PresetLabelKey } from "@/features/resource-label";
import { getUploadMetadata } from "@/lib/metadata";

import {
  type ResourceInfoEditSchemaType,
  resourceInfoEditSchema,
} from "./schema";

export function ResourceInfoEditModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  presetLabelKeys = [],
}: {
  open: boolean;
  onClose: () => void;
  onSubmit?: (data: Partial<ResourceInfoEditSchemaType>) => void;
  defaultValues?: Partial<ResourceInfoEditSchemaType>;
  presetLabelKeys?: PresetLabelKey[];
}) {
  const [loading, setLoading] = useState<boolean>(true);
  const modalRef = useRef<HTMLDialogElement | null>(null);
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
      const labels = await listPresetResourceLabelByPartner(presetLabelKeys);
      setValue("key", key);
      setValue(
        "labelIds",
        labels.data?.map((item) => item.id),
      );
      setValue(
        "mimeType",
        defaultValues?.mimeType ??
          (metadataResponse.ContentType as string | undefined),
      );
      setLoading(false);
    },
    [setValue, presetLabelKeys, defaultValues],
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
      const labels = await listResourceLabelsByPartner({});
      const options = labels.data?.map((label) => ({
        label: label.name,
        value: label.id,
      }));
      setLabelOptions(options || []);
    };
    void fetchLabels();
  }, []);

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
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>完善该文件信息</DialogTitle>
        </DialogHeader>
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
        <DialogFooter>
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
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              取消
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@repo/ui/button";
import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";
import { useCallback, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { FormContainer, FormItem } from "src/components/edit-form";

import { getResourceByKey } from "@/app/(admin)/action";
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
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ResourceInfoEditSchemaType) => void;
  defaultValues?: Partial<ResourceInfoEditSchemaType>;
}) {
  const modalRef = useRef<HTMLDialogElement | null>(null);
  const { control, setValue, handleSubmit } =
    useForm<ResourceInfoEditSchemaType>({
      resolver: zodResolver(resourceInfoEditSchema),
      defaultValues: {
        settings: defaultValues?.settings,
        mimeType: defaultValues?.mimeType,
      },
    });

  const setResourceInfo = useCallback(
    async (url: string) => {
      const metadataResponse = await getUploadMetadata(url);
      const key = metadataResponse?.Metadata?.md5;
      if (!key) {
        return;
      }

      const resourceResponse = await getResourceByKey(key);
      const resource = resourceResponse.data;
      if (!resource) {
        return;
      }
      setValue("name", resource.name);
      setValue("key", resource.key);
      setValue("labels", resource.labels?.map((label) => label.name).join(","));
      setValue("settings", resource.settings);
      setValue("mimeType", resource.contentType);
    },
    [setValue],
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

  const handleClick = handleSubmit((data) => {
    onSubmit(data);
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
            <FormLabel htmlFor="labels" title="标签" />
            <FormInput
              className="w-full !border-0 focus:!outline-0"
              control={control}
              id="labels"
              name="labels"
              placeholder="请输入"
              size="sm"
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
      </ModalBody>
      <ModalActions>
        <Button color="error" size="sm" onClick={onClose}>
          取消
        </Button>
        <Button color="primary" size="sm" type="button" onClick={handleClick}>
          确定
        </Button>
      </ModalActions>
    </Modal>
  );
}

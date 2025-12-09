"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import type { DigitalContentInfo } from "@/features/push/message";
import { FormResourceSelect } from "@/features/push/message/react";

import {
  createCreateDigitalContentSchema,
  type CreateDigitalContentSchemaType,
} from "./schema";

interface CreateDigitalContentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (data: CreateDigitalContentSchemaType) => void | Promise<void>;
  digitalContentInfos?: DigitalContentInfo[];
}

export function CreateDigitalContentDialog({
  open,
  onOpenChange,
  onConfirm,
  digitalContentInfos = [],
}: CreateDigitalContentDialogProps) {

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createCreateDigitalContentSchema(digitalContentInfos),
    defaultValues: {
      type: undefined,
      resource: "",
    },
    async onSubmit(data, { close }) {
      try {
        await onConfirm(data);
        close();
        onOpenChange(false);
      } catch (error) {
        console.error(error);
      }
    },
  });

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <FormDialog
      title="添加数字内容"
      open={open}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormResourceSelect
        control={form.control}
        resourceTypeField="type"
        resourceField="resource"
        setValue={form.setValue}
        containerClassName="border h-9 rounded-lg px-3 py-2"
      />
    </FormDialog>
  );
}


"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { FormUploader } from "@/components/forms/upload";
import { Md5Result } from "@/components/uploader/utils";
import { CreateFirmwareDto } from "@/features/firmware";

import { createFirmwareAction } from "./action";
import { createFirmwareSchema, CreateFirmwareSchemaType } from "./schema";

interface CreateFirmwareProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateFirmwareModal({
  open,
  onOpenChange,
}: CreateFirmwareProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createFirmwareSchema,
    defaultValues: {
      depot: "",
      version: "",
      imageUrl: "",
      imageMD5: "",
      dataFileUrl: "",
      dataFileMD5: "",
    },
    async onSubmit(data: CreateFirmwareDto, { toast, close, setError }) {
      try {
        const res = await createFirmwareAction(data);
        if (res.success) {
          toast.success("成就创建成功");
          close();
          onOpenChange(false);
        } else if (res.errors) {
          Object.entries(res.errors).forEach(([key, value]) => {
            setError(key as keyof CreateFirmwareSchemaType, {
              message: value,
            });
          });
        } else {
          toast.error(res.message || "操作失败");
        }
      } catch (error) {
        // console.log(error);
      }
    },
  });

  return (
    <FormDialog
      title="创建固件"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="depot"
        label="仓库"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
      <FormInput
        name="version"
        label="版本"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
      <FormUploader
        label="镜像"
        control={form.control}
        name="imageUrl"
        maxFiles={1}
        enableHash
        upload={{
          uploadDir: uploadPaths.firmware.image,
        }}
        layout={{
          selectorConfigs: {
            media: {
              width: "120px",
              height: "120px",
            },
          },
          listConfigs: {
            fileItemMedia: {
              width: "120px",
              height: "120px",
            },
          },
          enableDelete: false,
          enableUrlSelector: false,
        }}
        onBatchSuccess={(files) => {
          if (files[0]) {
            if (files[0].metadata?.md5) {
              form.setValue(
                "imageMD5",
                (files[0].metadata.md5 as Md5Result).md5 as string,
              );
            }
          }
        }}
      />
      <FormUploader
        label="数据"
        control={form.control}
        name="dataFileUrl"
        maxFiles={1}
        enableHash
        upload={{
          uploadDir: uploadPaths.firmware.data,
        }}
        layout={{
          selectorConfigs: {
            media: {
              width: "120px",
              height: "120px",
            },
          },
          listConfigs: {
            fileItemMedia: {
              width: "120px",
              height: "120px",
            },
          },
          enableDelete: false,
          enableUrlSelector: false,
        }}
        onBatchSuccess={(files) => {
          if (files[0]) {
            if (files[0].metadata?.md5) {
              form.setValue(
                "dataFileMD5",
                (files[0].metadata.md5 as Md5Result).md5 as string,
              );
            }
          }
        }}
      />
    </FormDialog>
  );
}

"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { useConfirmDialog } from "@/components/dialog";
import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { FormUploader } from "@/components/forms/upload";
import { Md5Result } from "@/components/uploader/utils";

import { updqateResourceById } from "./action";
import { editResourceSchema, EditResourceSchemaType } from "./schema";
import { useResource } from "./use-resource";

function ResourceEditDialog() {
  const {
    resourceToEdit,
    resourceLabelOptions,
    showEditDialog,
    setResourceToEdit,
    setShowEditDialog,
    partnerId,
  } = useResource();
  const { confirm } = useConfirmDialog();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: editResourceSchema,
    defaultValues: {
      name: resourceToEdit?.name || "",
      url: resourceToEdit?.url || "",
      labelIds: (resourceToEdit?.labels || []).map((label) => label.id),
      key: resourceToEdit?.key || "",
      contentType: resourceToEdit?.contentType || "",
      partnerId: partnerId || "",
    },
    deps: [resourceToEdit?.id, partnerId], // 当编辑对象或 partnerId 变化时重置
    async onSubmit(data: EditResourceSchemaType, { toast, close, setError }) {
      if (!resourceToEdit) return;

      try {
        const response = await updqateResourceById(resourceToEdit.id, data);
        if (response.success) {
          toast.success("资源已更新");
          close();
          setResourceToEdit(null);
          setShowEditDialog(false);
        } else if (response.errorCode === "DUPLICATE_PARTNER_KEY") {
          // 出现重复key错误时，显示确认对话框
          try {
            await confirm({
              title: "文件重复",
              description: "已经有相同的文件存在，是否覆盖？",
              confirmText: "是",
              cancelText: "否",
              onConfirm: async () => {
                const overwriteResponse = await updqateResourceById(
                  resourceToEdit.id,
                  {
                    ...data,
                    overwrite: true,
                  },
                );
                if (overwriteResponse.success) {
                  toast.success("资源覆盖成功");
                  close();
                  setResourceToEdit(null);
                  setShowEditDialog(false);
                } else {
                  toast.error(overwriteResponse.message || "资源覆盖失败");
                }
              },
            });
          } catch {
            toast.error("覆盖失败，请重试");
          }
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof EditResourceSchemaType, { message: value });
          });
        } else {
          toast.error(response.message || "资源更新失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  // 提前返回
  if (!resourceToEdit || !showEditDialog) return null;

  return (
    <FormDialog
      title="编辑资源"
      open={showEditDialog}
      onOpenChange={setShowEditDialog}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
      classNames={{
        content: "h-[528px] w-[460px]",
      }}
    >
      <FormUploader
        label="内容"
        control={form.control}
        name="url"
        maxFiles={1}
        enableHash
        upload={{
          uploadDir: uploadPaths.resource.url(resourceToEdit.id),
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
        }}
        onBatchSuccess={(files) => {
          if (files[0]) {
            // 自动设置文件类型和 hash
            form.setValue("contentType", files[0].type);
            if (files[0].metadata?.md5) {
              form.setValue("key", (files[0].metadata.md5 as Md5Result).md5);
            }
            // 自动填充文件名（仅当用户未输入时）
            if (files[0].nameWithoutExtension && !form.getValues("name")) {
              form.setValue("name", files[0].nameWithoutExtension);
            }
          }
        }}
      />
      <FormInput
        control={form.control}
        name="name"
        label="资源名"
        placeholder="文件名"
      />
      <FormCombobox
        control={form.control}
        classNames="overflow-hidden text-sm border-border/70"
        multiple
        allowClear
        name="labelIds"
        options={resourceLabelOptions}
        placeholder="请选择"
        label="标签（非必填）"
        searchAble
        placeholderClassName="text-sm"
      />
      <FormInput
        control={form.control}
        name="contentType"
        label="文件类型（非必填）"
        placeholder="文件类型"
      />
    </FormDialog>
  );
}

export { ResourceEditDialog };

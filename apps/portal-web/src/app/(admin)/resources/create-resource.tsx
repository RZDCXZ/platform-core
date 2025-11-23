import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { useConfirmDialog } from "@/components/dialog";
import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { FormUploader } from "@/components/forms/upload";
import { Md5Result } from "@/components/uploader/utils";

import {
  createResourceWithBaseInfo,
  createResourceWithLabelMerge,
} from "./action";
import { createResourceSchema, CreateResourceSchemaType } from "./schema";
import { useResource } from "./use-resource";

export function CreateResourceModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    resourceLabelOptions,
    partnerId,
    initialLabelId,
  } = useResource();
  const { confirm } = useConfirmDialog();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createResourceSchema,
    defaultValues: {
      name: "",
      url: "",
      partnerId: partnerId || "",
      labelIds: initialLabelId ? [initialLabelId] : [],
    },
    deps: [initialLabelId, partnerId], // 当这些值变化时重置表单
    async onSubmit(data: CreateResourceSchemaType, { toast, close, setError }) {
      try {
        // 判断是否使用智能创建（有初始标签时）
        if (initialLabelId) {
          // 使用智能创建，会自动处理已存在资源的标签合并
          const response = await createResourceWithLabelMerge(data);
          if (response.success) {
            toast.success("资源创建成功");
            close();
            setShowCreateModal(false);
          } else if (response.errors) {
            // 处理字段级错误
            Object.entries(response.errors).forEach(([key, value]) => {
              setError(key as keyof CreateResourceSchemaType, {
                message: value,
              });
            });
          } else {
            toast.error(response.message || "资源创建失败");
          }
        } else {
          // 使用原有的创建逻辑（包含覆盖确认）
          const response = await createResourceWithBaseInfo(data);
          if (response.success) {
            toast.success("资源创建成功");
            close();
            setShowCreateModal(false);
          } else if (response.errorCode === "DUPLICATE_PARTNER_KEY") {
            // 出现重复key错误时，显示确认对话框
            try {
              await confirm({
                title: "文件重复",
                description: "已经有相同的文件存在，是否覆盖？",
                confirmText: "是",
                cancelText: "否",
                onConfirm: async () => {
                  const overwriteResponse = await createResourceWithBaseInfo({
                    ...data,
                    overwrite: true,
                  });
                  if (overwriteResponse.success) {
                    toast.success("资源覆盖成功");
                    close();
                    setShowCreateModal(false);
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
              setError(key as keyof CreateResourceSchemaType, {
                message: value,
              });
            });
          } else {
            toast.error(response.message || "资源创建失败");
          }
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="新建资源"
      open={showCreateModal}
      onOpenChange={setShowCreateModal}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormUploader
        label="内容"
        control={form.control}
        name="url"
        maxFiles={1}
        enableHash
        upload={{
          uploadDir: uploadPaths.resource.url(),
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
        multiple
        allowClear
        name="labelIds"
        options={resourceLabelOptions}
        placeholder="请选择"
        label="标签 (非必填)"
        searchAble
        placeholderClassName="text-sm"
      />
      <FormInput
        control={form.control}
        name="contentType"
        label="文件类型 (非必填)"
        placeholder="文件类型"
      />
    </FormDialog>
  );
}

"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { FormNumberInput } from "@/components/forms/number-input";
import { FormUploader } from "@/components/forms/upload/form-uploader";
import { FormPartnerSelect } from "@/features/partner/react";
import { FormResourceSelect } from "@/features/resource-policy/react";

import {
  createResourcePolicyAction,
  updateResourcePolicyAction,
} from "./action";
import {
  createResourcePolicySchema,
  CreateResourcePolicySchemaType,
  editResourcePolicySchema,
  EditResourcePolicySchemaType,
} from "./schema";
import { useResourcePolicy } from "./use-resource-policy";

export function CreateResourcePolicyModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    showEditModal,
    setShowEditModal,
    currentPolicy,
    setCurrentPolicy,
  } = useResourcePolicy();

  // 确定当前是否为编辑模式
  const isEditMode = showEditModal && !!currentPolicy;
  const isOpen = showCreateModal || showEditModal;

  // 根据模式选择对应的 schema 和默认值
  const schema = isEditMode
    ? editResourcePolicySchema
    : createResourcePolicySchema;
  const defaultValues =
    isEditMode && currentPolicy
      ? {
          scopeLevel: "PARTNER" as const,
          resourceType: currentPolicy.resourceType,
          displayName: currentPolicy.displayName || "",
          title: currentPolicy.title || "",
          scope: currentPolicy.scope.split(":")[0] || "",
          resource: currentPolicy.resource || "",
          displayOrder: currentPolicy.displayOrder,
          description: currentPolicy.description || "",
          thumbnail: currentPolicy.thumbnail || "",
        }
      : {
          scopeLevel: "PARTNER" as const,
          resourceType: undefined,
          displayName: "",
          title: "",
          scope: "",
          resource: "",
          displayOrder: undefined,
          description: "",
          thumbnail: "",
        };

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema,
    defaultValues,
    deps: [currentPolicy?.id], // 当 currentPolicy 变化时重置表单
    async onSubmit(
      data: CreateResourcePolicySchemaType | EditResourcePolicySchemaType,
      { toast, close, setError },
    ) {
      try {
        let response;
        if (isEditMode && currentPolicy) {
          // 编辑模式
          response = await updateResourcePolicyAction(currentPolicy.id, data);
          if (response.success) {
            toast.success("资源访问策略更新成功");
            close();
            setShowEditModal(false);
            setCurrentPolicy(null);
          }
        } else {
          // 创建模式
          response = await createResourcePolicyAction(
            data as CreateResourcePolicySchemaType,
          );
          if (response.success) {
            toast.success("资源访问策略创建成功");
            close();
            setShowCreateModal(false);
          }
        }

        // 处理错误
        if (!response.success) {
          if (response.errors) {
            Object.entries(response.errors).forEach(([key, value]) => {
              setError(
                key as keyof (CreateResourcePolicySchemaType &
                  EditResourcePolicySchemaType),
                { message: value },
              );
            });
          } else {
            toast.error(response.message || "操作失败");
          }
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setShowCreateModal(false);
      setShowEditModal(false);
      setCurrentPolicy(null);
    }
  };

  const title = isEditMode ? "编辑资源访问策略" : "新建资源访问策略";

  return (
    <FormDialog
      title={title}
      open={isOpen}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="title"
        label="标题 (非必填)"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
      <div className="flex flex-col gap-2">
        <FormPartnerSelect
          control={form.control}
          name="scope"
          label="资源访问策略"
          placeholder="请选择合作伙伴"
          allowClear
          classNames="h-9"
        />
        <FormResourceSelect
          control={form.control}
          resourceTypeField="resourceType"
          resourceField="resource"
          setValue={form.setValue}
          containerClassName="border h-9 rounded-lg px-3 py-2 mb-2"
        />
      </div>
      <FormNumberInput
        name="displayOrder"
        label="展示顺序"
        placeholder="请输入正整数"
        control={form.control}
        min={1}
      />
      <FormInput
        name="displayName"
        label="显示名称 (非必填)"
        placeholder="请输入"
        control={form.control}
        allowClear
      />
      <FormInput
        name="description"
        label="描述 (非必填)"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
      <FormUploader
        className="mb-6"
        label="缩略图 (非必填)"
        accept="image/*"
        control={form.control}
        name="thumbnail"
        upload={{
          uploadDir: uploadPaths.resourcePolicy.thumbnail(
            isEditMode && currentPolicy?.id ? currentPolicy.id : undefined,
          ),
        }}
        layout={{
          selectorConfigs: {
            media: {
              className: "w-[120px] h-[120px]",
            },
          },
          listConfigs: {
            fileItemMedia: {
              className: "w-[120px] h-[120px]",
            },
          },
        }}
      />
    </FormDialog>
  );
}

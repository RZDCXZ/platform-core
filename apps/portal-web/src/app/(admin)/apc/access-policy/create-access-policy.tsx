"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { FormNumberInput } from "@/components/forms/number-input";
import { FormUploader } from "@/components/forms/upload";
import {
  FormResourceSelect,
  FormScopeSelect,
} from "@/features/access-policy/react";

import { createAccessPolicyAction, updateAccessPolicyAction } from "./action";
import {
  createAccessPolicySchema,
  CreateAccessPolicySchemaType,
  editAccessPolicySchema,
  EditAccessPolicySchemaType,
} from "./schema";
import { useAccessPolicy } from "./use-access-policy";

export function CreateAccessPolicyModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    showEditModal,
    setShowEditModal,
    currentPolicy,
    setCurrentPolicy,
  } = useAccessPolicy();

  // 确定当前是否为编辑模式
  const isEditMode = showEditModal && !!currentPolicy;
  const isOpen = showCreateModal || showEditModal;

  // 根据模式选择对应的 schema 和默认值
  const schema = isEditMode ? editAccessPolicySchema : createAccessPolicySchema;
  const defaultValues =
    isEditMode && currentPolicy
      ? {
          scopeLevel: currentPolicy.scopeLevel,
          resourceType: currentPolicy.resourceType,
          displayName: currentPolicy.displayName || "",
          title: currentPolicy.title || "",
          scope: currentPolicy.scope.split(":")[0] || "",
          resource: currentPolicy.resource || "",
          displayOrder: currentPolicy.displayOrder,
          description: currentPolicy.discription || "",
          thumbnail: currentPolicy.thumbnail || "",
        }
      : {
          scopeLevel: undefined,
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
      data: CreateAccessPolicySchemaType | EditAccessPolicySchemaType,
      { toast, close, setError },
    ) {
      try {
        let response;
        if (isEditMode && currentPolicy) {
          // 编辑模式
          response = await updateAccessPolicyAction(currentPolicy.id, data);
          if (response.success) {
            toast.success("访问策略更新成功");
            close();
            setShowEditModal(false);
            setCurrentPolicy(null);
          }
        } else {
          // 创建模式
          response = await createAccessPolicyAction(
            data as CreateAccessPolicySchemaType,
          );
          if (response.success) {
            toast.success("访问策略创建成功");
            close();
            setShowCreateModal(false);
          }
        }

        // 处理错误
        if (!response.success) {
          if (response.errors) {
            Object.entries(response.errors).forEach(([key, value]) => {
              setError(
                key as keyof (CreateAccessPolicySchemaType &
                  EditAccessPolicySchemaType),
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

  const title = isEditMode ? "编辑访问策略" : "新建访问策略";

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
        <FormScopeSelect
          control={form.control}
          scopeLevelField="scopeLevel"
          scopeField="scope"
          label="访问策略"
          setValue={form.setValue}
          containerClassName="border h-9 rounded-lg px-3 py-2 mb-2"
          policy={isEditMode ? currentPolicy ?? undefined : undefined}
        />
        <FormResourceSelect
          control={form.control}
          resourceTypeField="resourceType"
          resourceField="resource"
          setValue={form.setValue}
          containerClassName="border h-9 rounded-lg px-3 py-2 mb-2"
          policy={isEditMode ? currentPolicy ?? undefined : undefined}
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
        maxFiles={1}
        upload={{
          uploadDir: uploadPaths.accessPolicy.thumbnail(
            isEditMode && currentPolicy?.id ? currentPolicy.id : undefined,
          ),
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
      />
    </FormDialog>
  );
}

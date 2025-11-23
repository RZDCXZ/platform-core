"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { createResourceLabelAction } from "./action";
import { createResourceLabelSchema, CreateResourceLabelSchemaType } from "./schema";
import { useResourceLabel } from "./use-resource-label";

export function CreateResourceLabel() {
  const {
    showCreateModal,
    setShowCreateModal,
    partnerId
  } = useResourceLabel();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createResourceLabelSchema,
    defaultValues: {
      name: "",
      key: "",
      description: "",
      color: "#8c8c8c",
      partnerId: partnerId || "",
    },
    deps: [partnerId], // 当 partnerId 变化时重置
    async onSubmit(
      data: CreateResourceLabelSchemaType,
      { toast, close, setError }
    ) {
      try {
        // 过滤空字段
        const submitData = {
          ...data,
          ...(data.color ? {} : { color: undefined }),
          ...(data.key ? {} : { key: undefined }),
        };

        const response = await createResourceLabelAction(submitData);

        if (response.success && response.data) {
          toast.success("标签创建成功");
          close();
          setShowCreateModal(false);
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateResourceLabelSchemaType, {
              message: value,
            });
          });
        } else {
          toast.error(response.message || "标签创建失败");
        }
      } catch (error) {
        toast.error("标签创建失败，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="新建标签"
      open={showCreateModal}
      onOpenChange={setShowCreateModal}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        control={form.control}
        name="name"
        placeholder="请输入"
        label="标签名"
      />
    </FormDialog>
  );
}

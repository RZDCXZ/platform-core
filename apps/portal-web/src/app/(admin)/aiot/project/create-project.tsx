"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { createProjectAction } from "./action";
import { createProjectSchema, CreateProjectSchemaType } from "./schema";

interface CreateProjectProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateProjectModal({ open, onOpenChange }: CreateProjectProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createProjectSchema,
    defaultValues: {
      name: "",
      key: "",
    },
    async onSubmit(data: CreateProjectSchemaType, { toast, close, setError }) {
      try {
        const response = await createProjectAction(data);
        if (response.success) {
          toast.success("项目创建成功");
          close();
          onOpenChange(false);
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateProjectSchemaType, {
              message: value,
            });
          });
        } else {
          // 处理全局错误
          toast.error(response.message || "操作失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="新建项目"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="name"
        label="项目名称"
        control={form.control}
        placeholder="请输入"
        allowClear
      />

      <FormInput
        name="key"
        label="项目KEY"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
    </FormDialog>
  );
}

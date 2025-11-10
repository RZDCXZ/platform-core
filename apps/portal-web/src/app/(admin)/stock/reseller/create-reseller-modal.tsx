"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { createResellerWithBaseInfo } from "./action";
import { createResellerSchema, type CreateResellerSchemaType } from "./schema";
import { useReseller } from "./use-reseller";

interface CreateResellerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bu: string;
}

export function CreateResellerModal({
  open,
  onOpenChange,
  bu,
}: CreateResellerModalProps) {
  const { reset: resetSearch } = useReseller();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createResellerSchema,
    defaultValues: {
      name: "",
      bu,
    },
    deps: [bu], // 当 bu 变化时重置表单
    async onSubmit(data: CreateResellerSchemaType, { toast, close, setError }) {
      try {
        const response = await createResellerWithBaseInfo(data);
        if (response.success) {
          toast.success("经销商创建成功");
          close();
          resetSearch();
          onOpenChange(false);
        } else if (response.errors) {
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateResellerSchemaType, {
              message: value,
            });
          });
        } else {
          toast.error(response.message || "经销商创建失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="新建经销商"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="name"
        label="经销商名"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

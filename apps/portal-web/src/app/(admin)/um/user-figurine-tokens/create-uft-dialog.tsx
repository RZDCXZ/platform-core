"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { settings } from "@/config";
import { FormFigurineSelect } from "@/features/figurine/react/figurine-select";
import { FormUserSelect } from "@/features/user";
import { callActionWithIntercept } from "@/lib/action";

import { createUftAction } from "./action";
import { createUftSchema, type CreateUftSchemaType } from "./schema";

interface CreateUftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateUftDialog({ open, onOpenChange }: CreateUftDialogProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createUftSchema,
    defaultValues: {
      figurineId: "",
      owner: "",
    },
    async onSubmit(data: CreateUftSchemaType, { toast, close, setError }) {
      try {
        const response = await callActionWithIntercept(
          () => createUftAction(data),
          { toast },
        );

        // 如果返回 null，说明已经被拦截处理了（权限错误或404）
        if (!response) return;

        if (response.success) {
          toast.success("UFT 创建成功");
          close();
          onOpenChange(false);
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateUftSchemaType, {
              message: value,
            });
          });
        } else {
          toast.error(response.message || "创建失败");
        }
      } catch {
        toast.error("网络错误，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="新建 UFT"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormFigurineSelect
        name="figurineId"
        label="小塑像"
        control={form.control}
        placeholder="请选择"
        allowClear
      />
      <FormUserSelect
        name="owner"
        label="用户"
        control={form.control}
        placeholder="请选择"
        allowClear
        query={{
          scope: settings.pal.user.scopes.split(","),
          sort: "-createAt",
        }}
      />
    </FormDialog>
  );
}

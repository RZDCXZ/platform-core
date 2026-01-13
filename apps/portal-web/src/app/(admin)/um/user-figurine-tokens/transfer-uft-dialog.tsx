"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { settings } from "@/config";
import { FormUserSelect } from "@/features/user";
import type { UserFigurineToken } from "@/features/user-figurine-tokens";
import { callActionWithIntercept } from "@/lib/action";

import { transferAndAcceptUftAction } from "./action";
import { transferUftSchema, type TransferUftSchemaType } from "./schema";

interface TransferUftDialogProps {
  uft: UserFigurineToken | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransferUftDialog({
  uft,
  open,
  onOpenChange,
}: TransferUftDialogProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: transferUftSchema,
    defaultValues: {
      palId: "",
    },
    async onSubmit(data: TransferUftSchemaType, { toast, close, setError }) {
      if (!uft) return;

      const response = await callActionWithIntercept(
        () => transferAndAcceptUftAction(uft.id, data),
        { toast },
      );

      if (!response) return;

      if (response.success) {
        toast.success("UFT 转移成功");
        close();
        onOpenChange(false);
      } else {
        // 检查是否有表单字段错误
        if (response.errors && response.errors.palId) {
          // 如果有 palId 字段错误，设置到字段上
          setError("palId", { message: response.errors.palId });
        } else if (response.message) {
          // 否则将通用错误消息显示在 palId 字段下（因为这是唯一的表单字段）
          setError("palId", { message: response.message });
        } else {
          toast.error("转移失败");
        }
      }
    },
  });

  return (
    <FormDialog
      title="转移 UFT"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormUserSelect
        name="palId"
        label="转移目标用户"
        control={form.control}
        includePalId // 包含 palId 数据
        valueField="palId" // 选中的值为用户的palId字段
        query={{
          scope: settings.pal.user.scopes.split(","),
          sort: "-createAt",
        }}
      />
    </FormDialog>
  );
}

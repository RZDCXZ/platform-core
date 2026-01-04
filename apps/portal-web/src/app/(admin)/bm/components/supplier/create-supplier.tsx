"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { createSupplierAction } from "./action";
import { createSupplierSchema, type CreateSupplierSchemaType } from "./schema";
import { useSupplier } from "./use-supplier";

export function CreateSupplierModal() {
  const { showCreateModal, setShowCreateModal, refresh } = useSupplier();
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createSupplierSchema,
    defaultValues: {
      name: "",
    },
    async onSubmit(data, { toast, setError, reset, close }) {
      const response = await createSupplierAction(
        {
          name: data.name.trim(),
        },
        false, // 不revalidatePath，避免新增后弹窗消失，关闭弹窗的时候才刷新数据
      );
      if (response.success) {
        toast.success("供应商创建成功");
        reset();
        close();
        setShowCreateModal(false);
        void refresh();
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof CreateSupplierSchemaType, {
            message: String(value),
          });
        });
      } else {
        toast.error(response.message || "供应商创建失败");
      }
    },
  });

  return (
    <FormDialog
      title=""
      open={showCreateModal}
      onOpenChange={setShowCreateModal}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
      disableCancel
      classNames={{
        header: "hidden",
      }}
    >
      <FormInput
        label="供应商名"
        name="name"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

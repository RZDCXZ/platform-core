import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { createProductAction } from "./action";
import { createProductSchema, CreateProductSchemaType } from "./schema";
import { useProduct } from "./use-product";

interface CreateProductModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateProductModal({
  open,
  onOpenChange,
}: CreateProductModalProps) {
  const { reset: resetSearch } = useProduct();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createProductSchema,
    defaultValues: {
      name: "",
      sku: "",
      guaranteeDays: 365,
    },
    async onSubmit(
      data: CreateProductSchemaType,
      { toast, close, setError }
    ) {
      try {
        const response = await createProductAction(data);
        if (response.success) {
          toast.success("产品创建成功");
          resetSearch(); // 刷新列表数据
          close(); // 重置表单
          onOpenChange(false); // 关闭弹窗
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateProductSchemaType, {
              message: value,
            });
          });
        } else {
          // 处理全局错误
          toast.error(response.message || "产品创建失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="创建产品"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="产品名称"
        name="name"
        placeholder="产品名称"
        control={form.control}
      />
      <FormInput
        label="SKU"
        name="sku"
        placeholder="SKU"
        control={form.control}
      />
    </FormDialog>
  );
}

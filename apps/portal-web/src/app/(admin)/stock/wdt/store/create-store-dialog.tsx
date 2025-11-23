"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";

import { updateStoreById } from "./action";
import { wdtStoreEditSchema, type WdtStoreEditSchemaType } from "./schema";
import { useStore } from "./use-store";

interface CreateStoreDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateStoreDialog({
  open,
  onOpenChange,
}: CreateStoreDialogProps) {
  const { resellers, storeList, id } = useStore();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: wdtStoreEditSchema,
    defaultValues: {
      name: "",
      reseller: "",
      outboundType: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const transformedData = {
        syncConfigWdtWeiWaiXuLie: {
          store: [...storeList, { ...data }],
        },
      };
      const response = await updateStoreById(id, transformedData);

      if (response.success) {
        toast.success("店铺创建成功");
        close();
        onOpenChange(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof WdtStoreEditSchemaType, {
            message: value,
          });
        });
      } else {
        toast.error(response.message || "店铺创建失败");
      }
    },
  });

  return (
    <FormDialog
      title="新建店铺"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="店铺名"
        placeholder="店铺名"
        control={form.control}
        name="name"
      />
      <FormCombobox
        control={form.control}
        name="reseller"
        options={resellers}
        placeholder="经销商"
        label="经销商"
        allowClear
        searchAble
        classNames="text-sm"
        placeholderClassName="text-sm"
      />
      <FormCombobox
        control={form.control}
        name="outboundType"
        options={[
          { label: "零售", value: "RETAIL" },
          { label: "批发", value: "WHOLESALE" },
        ]}
        placeholder="销售类型"
        label="销售类型"
        allowClear
        placeholderClassName="text-sm"
      />
    </FormDialog>
  );
}

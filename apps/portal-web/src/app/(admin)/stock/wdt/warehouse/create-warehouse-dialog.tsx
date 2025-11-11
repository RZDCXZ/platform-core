"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";

import { updateWarehouseById } from "./action";
import { wdtWarehouseSchema, type WdtWarehouseSchemaType } from "./schema";
import { useWdtWarehouse } from "./use-warehouse";

interface CreateWarehouseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateWarehouseDialog({
  open,
  onOpenChange,
}: CreateWarehouseDialogProps) {
  const { warehouseList, id } = useWdtWarehouse();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: wdtWarehouseSchema,
    defaultValues: {
      type: "",
      name: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const transformedData = {
        syncConfigWdtWeiWaiXuLie: {
          warehouse: [...warehouseList, { ...data }],
        },
      };
      const response = await updateWarehouseById(id, transformedData);

      if (response.success) {
        toast.success("仓库创建成功");
        close();
        onOpenChange(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof WdtWarehouseSchemaType, {
            message: value,
          });
        });
      } else {
        toast.error(response.message || "仓库创建失败");
      }
    },
  });

  return (
    <FormDialog
      title="新建仓库"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        control={form.control}
        name="name"
        placeholder="仓库名"
        label="仓库名"
      />
      <FormCombobox
        control={form.control}
        name="type"
        options={[
          { label: "普通仓", value: "NORMAL" },
          { label: "售后仓", value: "AFTER_SALE" },
        ]}
        placeholder="仓库属性"
        label="仓库属性"
        allowClear
        placeholderClassName="text-sm"
      />
    </FormDialog>
  );
}

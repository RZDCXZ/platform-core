import { useMemo } from "react";

import { addMaterialBomItemAction } from "@/app/(admin)/bm/action";
import { useBom } from "@/app/(admin)/bm/components/use-bom";
import { useMaterial } from "@/app/(admin)/bm/context";
import { createBomSchema, CreateBomSchemaType } from "@/app/(admin)/bm/schema";
import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";

export function CreateBomModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    currentMaterial,
  } = useBom();

  const { getFilteredBomOptions, setCurrentMaterial } = useMaterial();

  const { form, handleSubmit, isLoading, resetForm } =
    useFormDialog({
      schema: createBomSchema,
      defaultValues: {
        materialId: "",
        quantity: undefined,
      },
      deps: [currentMaterial?.id],
      async onSubmit(data, { toast, close, setError }) {
        if (!currentMaterial) return;
        const response = await addMaterialBomItemAction(currentMaterial.id, data);
        if (response.success && response.data) {
          toast.success("子物料添加成功");
          // 同步更新当前物料的 bom
          if (currentMaterial && response.data) {
            setCurrentMaterial({
              ...currentMaterial,
              bom: [...(currentMaterial.bom || []), response.data],
            });
          }
          resetForm();
          close();
          setShowCreateModal(false);
          return;
        }
        if (response.errors) {
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateBomSchemaType, { message: String(value) });
          });
        } else {
          toast.error(response.message || "子物料添加失败");
        }
      },
    });

  const options = useMemo(
    () =>
      getFilteredBomOptions(currentMaterial?.id ?? "", currentMaterial?.bom ?? []),
    [getFilteredBomOptions, currentMaterial],
  );

  return (
    <FormDialog
      title="添加子物料"
      open={showCreateModal}
      onOpenChange={(open) => {
        if (!open) {
          resetForm();
          setShowCreateModal(false);
        } else {
          setShowCreateModal(true);
        }
      }}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
        <FormCombobox
          label="选择子物料"
          name="materialId"
          placeholder="请选择"
          control={form.control}
          options={options}
          searchAble
        />
        <FormInput
          control={form.control}
          classNames={{
            wrapper: "border-[1px]",
          }}
          name="quantity"
          type="number"
          min="1"
          step="1"
          placeholder="请输入"
          label="数量"
        />
    </FormDialog>
  );
}

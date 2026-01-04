"use client";

import { createFigurineAction } from "@/app/(admin)/dce/character/action";
import {
  editFigurineInfoSchema,
  type EditFigurineInfoSchemaType,
} from "@/app/(admin)/dce/character/schema";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { useFigurine } from "@/app/(admin)/dce/character/use-figurine";
import { FormDialog } from "@/components/dialog/form-dialog/form-dialog";
import { useFormDialog } from "@/components/dialog/form-dialog/use-form-dialog";
import { FormInput } from "@/components/forms/input";
import { callActionWithIntercept } from "@/lib/action";

interface CreateFigurineModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateFigurineModal({
  open,
  onOpenChange,
}: CreateFigurineModalProps) {
  const { character } = useCharacter();
  const { setFigurines } = useFigurine();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: editFigurineInfoSchema,
    defaultValues: {
      name: "",
    },
    deps: [character?.id],
    async onSubmit(data, { toast, close, setError }) {
      if (!character) {
        toast.error("请先选择角色");
        return;
      }

      const response = await callActionWithIntercept(
        () =>
          createFigurineAction({
            ...data,
            characterId: character.id,
          }),
        { toast },
      );

      if (!response) return;

      if (response.success) {
        toast.success("小塑像创建成功");
        setFigurines((pre) => [...pre, response.data!]);
        close();
        onOpenChange(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof EditFigurineInfoSchemaType, {
            message: value,
          });
        });
      } else {
        toast.error(response.message || "小塑像创建失败");
      }
    },
  });

  return (
    <FormDialog
      title="创建小塑像"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="小塑像名称"
        name="name"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

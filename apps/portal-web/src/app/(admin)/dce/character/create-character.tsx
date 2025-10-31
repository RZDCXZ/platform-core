import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { typeOptions } from "@/features/character/dto";

import { createCharacterAction } from "./action";
import { createCharacterSchema, type CreateCharacterSchemaType } from "./schema";
import { useCharacter } from "./use-character";

interface CreateCharacterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCharacterModal({
  open,
  onOpenChange,
}: CreateCharacterModalProps) {
  const { reset: resetSearch } = useCharacter();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createCharacterSchema,
    defaultValues: {
      name: "",
      type: undefined ,
    },
    async onSubmit(
      data: CreateCharacterSchemaType,
      { toast, close, setError }
    ) {
      try {
        const response = await createCharacterAction(data);
        if (response.success) {
          toast.success("角色创建成功");
          resetSearch(); // 刷新列表数据
          close(); // 重置表单
          onOpenChange(false); // 关闭弹窗
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateCharacterSchemaType, {
              message: value,
            });
          });
        } else {
          // 处理全局错误
          toast.error(response.message || "角色创建失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="新建角色"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="name"
        label="角色名"
        control={form.control}
        placeholder="请输入"
      />
      <FormCombobox
        label="角色类型"
        control={form.control}
        name="type"
        options={typeOptions}
        placeholder="请选择"
        allowClear
        placeholderClassName="text-sm"
      />
    </FormDialog>
  );
}

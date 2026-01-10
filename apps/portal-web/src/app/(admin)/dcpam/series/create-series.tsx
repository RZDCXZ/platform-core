"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormNumberInput } from "@/components/forms/number-input/form-number-input";
import { callActionWithIntercept } from "@/lib/action";

import { createSeriesAction } from "./action";
import {
  createSeriesSchema,
  CreateSeriesSchemaType,
} from "./schema";
import { useSeries } from "./use-series";

interface CreateSeriesProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateSeriesModal({
  open,
  onOpenChange,
}: CreateSeriesProps) {
  const { firmwareDepotOptions } = useSeries();
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createSeriesSchema,
    defaultValues: {
      seriesCode: undefined,
      depot: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const result = await callActionWithIntercept(
        () => createSeriesAction(data),
        { toast },
      );

      if (!result) return;

      if (result.success) {
        toast.success("设备系列编号创建成功");
        close();
        onOpenChange(false);
        return;
      }
      if (result.errors) {
        // 处理字段级错误
        Object.entries(result.errors).forEach(([key, value]) => {
          setError(key as keyof CreateSeriesSchemaType, {
            message: value as string,
          });
        });
        return;
      }
      toast.error(result.message || "创建失败");
    },
  });

  return (
    <FormDialog
      title="创建设备系列编号"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormNumberInput
        name="seriesCode"
        label="设备系列编号"
        control={form.control}
        placeholder="请输入"
        min={1}
      />
      <FormCombobox
        classNames="border-[0.5px] h-9 text-sm"
        control={form.control}
        name="depot"
        options={firmwareDepotOptions}
        placeholder="请选择"
        allowClear={false}
        label="固件仓库"
        searchAble
        renderValue={(value) =>
          firmwareDepotOptions.find((item) => item.value === value)?.label
        }
      />
    </FormDialog>
  );
}


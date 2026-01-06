"use client";

import { useEffect } from "react";

import {
  createMaterialAction,
  suggestCodeAction,
  addMaterialBomItemAction,
} from "@/app/(admin)/bm/action";
import { useMaterial } from "@/app/(admin)/bm/context";
import {
  createMaterialSchema,
  CreateMaterialSchemaType,
} from "@/app/(admin)/bm/schema";
import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { FormWeekPicker } from "@/components/forms/week-picker";
import dayjs from "@/dayjs-config";
import { materialTypeTreeOptions } from "@/features/material/dto";

export function CreateMaterialDialog() {
  const { createDialogOpen, setCreateDialogOpen, bomOptions } = useMaterial();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createMaterialSchema,
    defaultValues: {
      name: "",
      type: undefined,
      week: undefined,
      code: "",
      parentMaterialId: undefined,
    },
    async onSubmit(data, { toast, close, setError }) {
      // 拼接完整物料号（分类前缀 + 用户输入编码）
      const typePrefix = data.type ?? "";
      const fullCode = `${typePrefix}${data.code}`;
      const response = await createMaterialAction({
        name: data.name,
        type: data.type,
        week: data.week ?? undefined,
        code: fullCode,
      });
      if (response.success) {
        // 如果选择了父物料，将新物料添加到父物料的 BOM 中
        if (data.parentMaterialId && response.data?.id) {
          const bomResponse = await addMaterialBomItemAction(
            data.parentMaterialId,
            {
              materialId: response.data.id,
              quantity: 1,
            },
          );
          if (!bomResponse.success) {
            toast.error(
              `物料创建成功，但添加到父物料失败: ${bomResponse.message || "未知错误"}`,
            );
          }
        }
        toast.success("物料创建成功");
        resetForm();
        close();
        setCreateDialogOpen(false);
        return;
      }
      if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof CreateMaterialSchemaType, {
            message: String(value),
          });
        });
      } else {
        toast.error(response.message || "物料创建失败");
      }
    },
  });

  const watchedType = form.watch("type");

  useEffect(() => {
    const fetchSuggestedCode = async () => {
      if (watchedType) {
        try {
          const response = await suggestCodeAction(watchedType);

          if (response.success && response.data) {
            // 去掉前四位前缀
            const codePart = response.data.substring(4);
            form.setValue("code", codePart);
            form.clearErrors("code");
          } else if (response.errorCode === "MATERIAL_CODE_OVER_LIMIT_CODE") {
            // 检查是否是物料号超过9999的错误
            form.setValue("code", "0001A");
            form.clearErrors("code");
          } else {
            // 其他错误，设置表单错误
            form.setError("code", {
              message: response.message || "获取物料号失败",
            });
          }
        } catch (error) {
          console.error("获取物料号失败:", error);
          form.setError("code", {
            message: "获取物料号失败",
          });
        }
      } else {
        // 如果没有选择分类，清空编码
        form.setValue("code", "");
        form.clearErrors("code");
      }
    };

    fetchSuggestedCode();
  }, [watchedType, form]);

  const handleClose = () => {
    resetForm();
    setCreateDialogOpen(false);
  };

  return (
    <FormDialog
      title="新建物料"
      open={createDialogOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
        else setCreateDialogOpen(true);
      }}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="物料名称"
        name="name"
        placeholder="请输入"
        control={form.control}
      />
      <FormCombobox
        label="分类"
        name="type"
        placeholder="请选择"
        control={form.control}
        options={materialTypeTreeOptions}
        treeMode
      />
      <FormInput
        label="物料号"
        name="code"
        placeholder="请输入"
        prefix={`${form.watch("type") ?? "选择分类"} -`}
        control={form.control}
      />
      <FormWeekPicker
        label="周次日期"
        placeholder="请选择"
        name="week"
        control={form.control}
        allowClear={true}
        baseDate={dayjs("2024-01-01").toDate()}
        minDate={dayjs("2024-01-01").toDate()}
        tooltipContent="自动计算所选日期至2024年1月1日的周次"
      />
      <FormCombobox
        label="父物料（非必填）"
        name="parentMaterialId"
        placeholder="请选择"
        control={form.control}
        options={bomOptions}
        searchAble
        allowClear
      />
    </FormDialog>
  );
}

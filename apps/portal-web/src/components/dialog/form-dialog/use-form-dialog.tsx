import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useCallback, useEffect } from "react";
import { useForm, UseFormReturn, DeepPartial } from "react-hook-form";
import { z, ZodTypeAny } from "zod";

import { useToast } from "@/hooks/use-toast";

export interface UseFormDialogOptions<TSchema extends ZodTypeAny> {
  /** zod 校验 schema */
  schema: TSchema;
  /** 表单默认值 - 使用 DeepPartial 允许部分字段为 undefined */
  defaultValues: DeepPartial<z.infer<TSchema>>;
  /**
   * 表单提交处理函数
   * @param data 表单数据
   * @param helpers 辅助方法集合
   */
  onSubmit: (
    data: z.infer<TSchema>,
    helpers: {
      toast: ReturnType<typeof useToast>;
      close: () => void;
      setError: UseFormReturn<z.infer<TSchema>>["setError"];
      reset: UseFormReturn<z.infer<TSchema>>["reset"];
    },
  ) => Promise<void>;
  /** 依赖数组，用于重置表单 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 允许用户传入任意依赖
  deps?: any[];
}

export interface UseFormDialogReturn<TSchema extends ZodTypeAny> {
  /** react-hook-form 实例 */
  form: UseFormReturn<z.infer<TSchema>>;
  /** 处理后的提交函数 */
  handleSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  /** 加载状态 */
  isLoading: boolean;
  /** toast 实例 */
  toast: ReturnType<typeof useToast>;
  /** 重置表单到初始状态 */
  resetForm: () => void;
}

export function useFormDialog<TSchema extends ZodTypeAny>(
  options: UseFormDialogOptions<TSchema>,
): UseFormDialogReturn<TSchema> {
  const { schema, defaultValues, onSubmit, deps = [] } = options;

  const form = useForm<z.infer<TSchema>>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onChange", // 实时校验提升用户体验
  });

  const toast = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // 重置表单的稳定引用
  const resetForm = useCallback(() => {
    form.reset(defaultValues);
    form.clearErrors(); // 清除所有校验错误
  }, [form, defaultValues]);

  // 依赖变化时重置表单
  useEffect(() => {
    resetForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps 是用户传入的动态数组，不能静态分析
  }, deps);

  const handleSubmit = form.handleSubmit(async (data) => {
    if (isLoading) return; // 防止重复提交

    setIsLoading(true);
    try {
      await onSubmit(data, {
        toast,
        setError: form.setError,
        reset: form.reset,
        close: resetForm,
      });
    } catch (error) {
      console.error("Form submission error:", error);
      toast.error("提交失败，请重试");
    } finally {
      setIsLoading(false);
    }
  });

  return {
    form,
    handleSubmit,
    isLoading,
    toast,
    resetForm,
  };
}

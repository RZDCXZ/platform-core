"use client";

import { useState } from "react";
import { useDebounce } from "react-use";

import type { UpdateFieldDto } from "@/components/data-table/types";

import type { z } from "zod";

interface FieldValidatorProps {
  schema: z.ZodTypeAny;
  columnId: string;
  rowIndex: number;
  onValid: (props: UpdateFieldDto) => void;
  initialError?: string;
}

export function useFieldValidator({
  schema,
  columnId,
  rowIndex,
  onValid,
  initialError,
}: FieldValidatorProps) {
  const [error, setError] = useState<string | null>(initialError || null);
  const [debouncedValue, setDebouncedValue] = useState<unknown>(undefined);
  const [touched, setTouched] = useState(false);
  const [extraData, setExtraData] = useState<unknown>(undefined);

  useDebounce(
    () => {
      if (!touched) return;
      const result = schema.safeParse(debouncedValue);
      if (result.success) {
        setError(null);
        onValid({
          rowIndex,
          columnId,
          value: result.data,
          data: extraData,
        });
      } else {
        setError(result.error.errors[0]?.message ?? "Invalid");
      }
    },
    300,
    [debouncedValue, touched, extraData],
  );

  const validateAndUpdate = (value: unknown, data?: unknown) => {
    // 重置错误状态，确保每次输入都能触发新的校验
    setError(null);
    setTouched(true);
    setDebouncedValue(value);
    setExtraData(data);
  };

  const reset = () => {
    setTouched(false);
    setError(null);
  };

  return {
    validateAndUpdate,
    error,
    reset,
  };
}

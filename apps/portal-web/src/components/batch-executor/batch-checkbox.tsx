"use client";

import { debounce } from "lodash";
import { Check, Loader2, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ControlledInput } from "@/components/forms/input";
import { Spin } from "@/components/loading";
import { BaseSheet } from "@/components/sheet";
import { TextTruncate } from "@/components/text-truncate";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SheetFooter } from "@/components/ui/sheet";

import {
  BatchExecutorStatus,
  useBatchExecutor,
  type BatchExecutorOptions,
} from "./use-batch-executor";

export interface BatchCheckboxItem {
  label: React.ReactNode | string;
  value: string;
  checked?: boolean;
}

export interface BatchCheckboxProps<T extends BatchCheckboxItem, R>
  extends BatchExecutorOptions<T, R> {
  open: boolean;
  title: string;
  onCancel?: () => void;
  onCompleted?: () => void;
  readOnly?: boolean; // 是否只读，true 时不允许执行
  canCheckAll?: boolean; // 是否允许全选
  multiple?: boolean; // 是否支持多选，false 时使用单选模式
  onSearch?: (keywords: string) => void;
  loading?: boolean;
  submitButtonText?: string;
  cancelButtonText?: string;
  placeholder?: string;
  keepSelectionOnSearch?: boolean; // 是否在搜索时保持选中状态，默认 true
}

export function BatchCheckbox<T extends BatchCheckboxItem, R>({
  open,
  title,
  loading,
  onCancel,
  onCompleted,
  items,
  execute,
  onSearch,
  concurrency,
  submitButtonText = "确定",
  cancelButtonText = "取消",
  readOnly = false,
  canCheckAll = true,
  multiple = true,
  placeholder = "请输入",
  keepSelectionOnSearch = true,
}: BatchCheckboxProps<T, R>) {
  const [keywords, setKeywords] = useState<string>("");
  const [checkedOptions, setCheckedOptions] = useState<string[]>([]);

  useEffect(() => {
    // 如果启用了 keepSelectionOnSearch，则合并已有选中项和 items 中的选中项
    // 否则直接使用 items 中的选中项
    if (keepSelectionOnSearch) {
      const itemCheckedValues = items
        .filter((item) => item.checked)
        .map((item) => item.value);

      // 合并：保留原有选中 + 新增的选中项
      setCheckedOptions((prev) => {
        const merged = new Set([...prev, ...itemCheckedValues]);
        return Array.from(merged);
      });
    } else {
      // 原有逻辑：直接使用 items 的选中状态
      setCheckedOptions(
        items.filter((item) => item.checked).map((item) => item.value),
      );
    }
  }, [items, keepSelectionOnSearch]);

  // 内部使用 useBatchExecutor
  const executor = useBatchExecutor({
    items,
    execute,
    concurrency,
  });

  const { status } = executor;
  const processing = status === BatchExecutorStatus.RUNNING;

  const handleCancel = () => {
    onCancel?.();
    if (processing) {
      executor.cancel();
    }
  };

  const handleClose = useCallback(() => {
    if (!processing) {
      executor.reset();
      setCheckedOptions([]);
      setKeywords("");
      onCancel?.();
    }
  }, [executor, onCancel, processing]);

  const handleCheckAll = (checked: boolean) => {
    if (checked) {
      // 全选：合并当前可见的 items 到已选中列表
      if (keepSelectionOnSearch) {
        setCheckedOptions((prev) => {
          const merged = new Set([...prev, ...items.map((item) => item.value)]);
          return Array.from(merged);
        });
      } else {
        setCheckedOptions(items.map((item) => item.value));
      }
    } else {
      // 取消全选：移除当前可见的 items
      if (keepSelectionOnSearch) {
        const currentItemValues = items.map((item) => item.value);
        setCheckedOptions((prev) =>
          prev.filter((value) => !currentItemValues.includes(value)),
        );
      } else {
        setCheckedOptions([]);
      }
    }
  };

  // 用 useMemo 确保 debounce 函数不会每次渲染都重新创建
  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        onSearch?.(value);
      }, 300), // 300ms 延迟
    [onSearch],
  );

  // 用 useCallback 保证 handleChange 不变
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setKeywords(value);
      debouncedSearch(value);
    },
    [debouncedSearch],
  );

  useEffect(() => {
    if (status === BatchExecutorStatus.COMPLETED) {
      handleClose();
      onCompleted?.();
    }
  }, [handleClose, onCompleted, status]);

  return (
    <BaseSheet
      open={open}
      onOpenChange={() => (processing ? undefined : handleClose())}
      title={title}
      contentClassName="pb-0 flex flex-col"
    >
      <Spin
        spinning={loading || processing}
        className="flex flex-1 flex-col overflow-hidden text-sm"
      >
        <div className="mt-5 px-4">
          <ControlledInput
            onChange={handleChange}
            placeholder={placeholder}
            value={keywords}
            allowClear
            suffix={<Search size={16} className="text-foreground" />}
          />
        </div>

        {!readOnly && canCheckAll && multiple && (
          <div className="flex flex-nowrap items-center gap-2 px-4 pt-5">
            <Checkbox
              className="!ring-0"
              checked={(() => {
                // 计算当前可见项中有多少被选中
                const currentItemValues = items.map((item) => item.value);
                const selectedCurrentItems = checkedOptions.filter((value) =>
                  currentItemValues.includes(value),
                );

                if (selectedCurrentItems.length === 0) {
                  return false;
                } else if (
                  selectedCurrentItems.length === currentItemValues.length
                ) {
                  return true;
                } else {
                  return "indeterminate";
                }
              })()}
              color="primary"
              onCheckedChange={handleCheckAll}
              id="select-all"
              disabled={readOnly || processing || loading || items.length === 0}
            />
            <Label htmlFor="select-all">全选</Label>
          </div>
        )}

        <div className="relative mb-5 flex-1 overflow-y-auto px-4 pt-6">
          {items.length === 0 ? (
            <div className="text-muted-foreground flex h-full items-center justify-center">
              暂无数据
            </div>
          ) : multiple ? (
            <div className="flex flex-col gap-6">
              {items.map((item) => (
                <div
                  className="flex flex-nowrap items-center gap-2"
                  key={item.value}
                >
                  <Checkbox
                    checked={
                      checkedOptions.findIndex(
                        (val) => String(val) === String(item.value),
                      ) >= 0
                    }
                    color="primary"
                    onCheckedChange={(checked) => {
                      if (readOnly || processing) {
                        return;
                      }
                      if (checked) {
                        setCheckedOptions([
                          ...checkedOptions,
                          String(item.value),
                        ]);
                      } else {
                        setCheckedOptions(
                          checkedOptions.filter(
                            (val) => String(val) !== String(item.value),
                          ),
                        );
                      }
                    }}
                    id={`batch-checkbox-${item.value}`}
                  />
                  <Label
                    htmlFor={`batch-checkbox-${item.value}`}
                    className="min-w-0 flex-1"
                  >
                    {typeof item.label === "string" ? (
                      <TextTruncate text={item.label} lines={1} />
                    ) : (
                      item.label
                    )}
                  </Label>
                </div>
              ))}
            </div>
          ) : (
            <RadioGroup
              value={checkedOptions[0] || ""}
              onValueChange={(value) => {
                if (readOnly || processing) {
                  return;
                }
                setCheckedOptions(value ? [value] : []);
              }}
              className="gap-6"
            >
              {items.map((item) => {
                const isSelected = checkedOptions[0] === String(item.value);

                return (
                  <div
                    className="flex flex-nowrap items-center gap-2"
                    key={item.value}
                  >
                    <RadioGroupItem
                      value={String(item.value)}
                      id={`batch-radio-${item.value}`}
                    />
                    <Label
                      htmlFor={`batch-radio-${item.value}`}
                      className="flex-1"
                    >
                      {item.label}
                    </Label>
                    {isSelected && (
                      <button
                        type="button"
                        className="cursor-pointer rounded p-0.5"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (!readOnly && !processing) {
                            setCheckedOptions([]);
                          }
                        }}
                        aria-label="取消选择"
                      >
                        <X size={14} className="text-gray-500" />
                      </button>
                    )}
                  </div>
                );
              })}
            </RadioGroup>
          )}
        </div>
        <SheetFooter className="border-border flex-shrink-0 border-t px-5 py-3">
          <div className="flex justify-end gap-2">
            {!readOnly && (
              <Button
                onClick={() => {
                  if (!processing) {
                    executor.start(checkedOptions);
                  }
                }}
                className="rounded"
                disabled={
                  processing ||
                  items.length === 0 ||
                  checkedOptions.length === 0
                }
                type="button"
              >
                {processing ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <Check size={16} />
                )}
                {submitButtonText}
              </Button>
            )}

            <Button
              onClick={handleCancel}
              className="rounded"
              variant="outline"
              type="button"
              disabled={!onCancel}
            >
              <X size={16} />
              {cancelButtonText}
            </Button>
          </div>
        </SheetFooter>
      </Spin>
    </BaseSheet>
  );
}

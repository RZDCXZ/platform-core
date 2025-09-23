"use client";

import { debounce } from "lodash";
import { Check, Loader2, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ControlledInput } from "@/components/forms/input";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import {
  BatchExecutorStatus,
  useBatchExecutor,
  type BatchExecutorOptions,
} from "./use-batch-executor";

export interface BatchCheckboxItem {
  label: React.ReactNode;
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
}: BatchCheckboxProps<T, R>) {
  const [keywords, setKeywords] = useState<string>("");
  const [checkedOptions, setCheckedOptions] = useState<string[]>([]);

  useEffect(() => {
    // 初始化时设置已选中的选项
    setCheckedOptions(
      items.filter((item) => item.checked).map((item) => item.value),
    );
  }, [items]);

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
    setCheckedOptions(checked ? items.map((item) => item.value) : []);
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
    <Sheet open={open} onOpenChange={processing ? undefined : handleClose}>
      <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[460px] rounded-none">
        <div className="flex h-full flex-col text-sm">
          <SheetHeader className="border-border border-b !p-0 !py-4">
            <SheetTitle className="!text-foreground/80 pl-4">
              {title}
            </SheetTitle>
          </SheetHeader>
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
                checked={
                  checkedOptions.length > 0 &&
                  checkedOptions.length < items.length
                    ? "indeterminate"
                    : checkedOptions.length === items.length
                }
                color="primary"
                onCheckedChange={handleCheckAll}
                id="select-all"
                disabled={readOnly || processing || loading}
              />
              <Label htmlFor="select-all">全选</Label>
            </div>
          )}

          <div className="relative mb-5 h-full grow overflow-y-auto px-4 pt-6">
            {(loading || processing) && (
              <Loading className="bg-background/60 absolute inset-0 z-50 flex items-center justify-center" />
            )}
            {multiple ? (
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
                    <Label htmlFor={`batch-checkbox-${item.value}`}>
                      {item.label}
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
          <SheetFooter className="border-border border-t px-5 py-3">
            <div className="flex justify-end gap-2">
              {!readOnly && (
                <Button
                  onClick={() => {
                    if (!processing) {
                      executor.start(checkedOptions);
                    }
                  }}
                  className="rounded"
                  disabled={processing}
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
        </div>
      </SheetContent>
    </Sheet>
  );
}

"use client";

import { Check, ChevronsUpDown, Loader2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { UseAsyncOptionsReturn } from "@/hooks/use-async-options";
import { cn } from "@/lib/utils";

export interface AsyncComboboxOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  color?: string;
}

export interface AsyncComboboxProps {
  /** 异步选项管理的返回值 */
  asyncOptions: UseAsyncOptionsReturn;

  /** 选中值变化回调 */
  onChange?: (
    value: string | number | (string | number)[],
    option: AsyncComboboxOption | AsyncComboboxOption[] | null,
  ) => void;

  /** 当前选中值 */
  value?: string | number | (string | number)[];

  /** 容器样式类名 */
  classNames?: string;

  /** placeholder 样式类名 */
  placeholderClassName?: string;

  /** placeholder 文本 */
  placeholder?: string;

  /** 是否允许清除 */
  allowClear?: boolean;

  /** 是否多选 */
  multiple?: boolean;

  /** 最大显示标签数 */
  maxTagCount?: number | "responsive";

  /** 通过 value 获取 label */
  getLabelByValue?: (value: string) => string;

  /** 下拉框开关状态变化回调 */
  onOpenChange?: (open: boolean) => void;

  /** 弹出层样式类名 */
  popoverClassName?: string;

  /** 是否禁用 */
  disabled?: boolean;

  /** 错误状态 */
  "aria-invalid"?: boolean;

  /** 空状态文本 */
  emptyText?: string;

  /** 加载更多文本 */
  loadingMoreText?: string;
}

export function AsyncCombobox({
  asyncOptions,
  onChange,
  value,
  classNames,
  placeholderClassName,
  placeholder = "请选择...",
  allowClear = false,
  multiple = false,
  maxTagCount = "responsive",
  getLabelByValue,
  onOpenChange,
  popoverClassName,
  disabled = false,
  "aria-invalid": ariaInvalid,
  emptyText = "未找到选项",
  loadingMoreText = "加载更多...",
}: AsyncComboboxProps) {
  const [open, setOpen] = useState(false);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tagWidths, setTagWidths] = useState<number[]>([]);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const plusNRef = useRef<HTMLSpanElement>(null);

  // 滚动加载相关
  const loadMoreTriggerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [isListMounted, setIsListMounted] = useState(false);

  // 使用 ref callback 追踪 CommandList 的挂载状态
  const handleListRef = useCallback((node: HTMLDivElement | null) => {
    listRef.current = node;
    setIsListMounted(!!node);
  }, []);

  const {
    options,
    loading,
    loadingMore,
    hasMore,
    searchValue,
    setSearchValue,
    loadMore,
  } = asyncOptions;

  // 获取完整的选项列表（包括已选但不在当前列表中的选项）
  const completeOptions = useMemo(() => {
    if (!value) return options;

    const valueArr = Array.isArray(value) ? value : [value];
    const missingValues = valueArr.filter(
      (v) => !options.some((opt) => opt.value === v),
    );

    if (missingValues.length === 0) return options;

    const missingOptions: AsyncComboboxOption[] = missingValues.map((v) => ({
      value: v,
      label: getLabelByValue?.(String(v)) || String(v),
      color: String(v),
      disabled: false,
    }));

    return [...options, ...missingOptions];
  }, [options, value, getLabelByValue]);

  // 监听容器宽度变化
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // 设置滚动加载观察器
  useEffect(() => {
    if (!open || !hasMore || !isListMounted || !listRef.current) {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
      return;
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !loading && !loadingMore && hasMore) {
          void loadMore();
        }
      },
      {
        root: listRef.current,
        rootMargin: "20px",
        threshold: 0.1,
      },
    );

    if (loadMoreTriggerRef.current) {
      observerRef.current.observe(loadMoreTriggerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [open, hasMore, loading, loadingMore, loadMore, isListMounted]);

  // 获取当前选中项（多选/单选）
  const selectedOptions = useMemo(() => {
    if (multiple) {
      const valueArr = Array.isArray(value) ? value : [];
      return valueArr.map(
        (v) =>
          completeOptions.find((opt) => opt.value === v) || {
            value: v,
            label: getLabelByValue?.(String(v)) || String(v),
            color: String(v),
            disabled: false,
          },
      );
    }
    return completeOptions.find((opt) => opt.value === value) || null;
  }, [completeOptions, value, multiple, getLabelByValue]);

  useEffect(() => {
    if (!multiple || !Array.isArray(selectedOptions)) return;
    tagRefs.current = tagRefs.current.slice(0, selectedOptions.length);
    const widths = tagRefs.current.map((el) => el?.offsetWidth || 0);
    setTagWidths(widths);
  }, [selectedOptions, containerWidth, multiple]);

  // 处理选项选择
  const handleSelect = (optionValue: string | number) => {
    const option = completeOptions.find((opt) => opt.value === optionValue);
    if (!option || option.disabled) return;

    if (multiple) {
      let newValue = Array.isArray(value) ? [...value] : [];
      if (newValue.includes(option.value)) {
        newValue = newValue.filter((v) => v !== option.value);
      } else {
        newValue.push(option.value);
      }

      const allSelectedOptions = newValue.map(
        (v) =>
          completeOptions.find((opt) => opt.value === v) || {
            value: v,
            label: getLabelByValue?.(String(v)) || String(v),
            color: String(v),
            disabled: false,
          },
      );

      onChange?.(newValue, allSelectedOptions);
    } else {
      onChange?.(option.value, option);
      setOpen(false);
    }
  };

  // 清除所有选中项
  const handleClearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(multiple ? [] : "", multiple ? [] : null);
    setOpen(false);
  };

  // 单个 tag 移除
  const handleRemoveTag = (e: React.MouseEvent, tagValue: string | number) => {
    e.stopPropagation();
    if (!Array.isArray(value)) return;

    const newValue = value.filter((v) => v !== tagValue);
    const remainingOptions = newValue.map(
      (v) =>
        completeOptions.find((opt) => opt.value === v) || {
          value: v,
          label: getLabelByValue?.(String(v)) || String(v),
          color: String(v),
          disabled: false,
        },
    );

    onChange?.(newValue, remainingOptions);
  };

  // 渲染 tag 列表
  const renderTags = () => {
    if (
      !multiple ||
      !Array.isArray(selectedOptions) ||
      selectedOptions.length === 0
    ) {
      return null;
    }

    const isResponsive = maxTagCount === "responsive";
    let visibleTags = selectedOptions;
    let hiddenCount = 0;

    if (
      isResponsive &&
      containerWidth > 0 &&
      tagWidths.length === selectedOptions.length
    ) {
      const tagSpacing = 8;
      const tagPadding = 32;
      const paddedTagWidths = tagWidths.map((w) => w + tagPadding);
      let count = 0;

      for (let i = 0; i < selectedOptions.length; i++) {
        const testCount = i + 1;
        const testHiddenCount = selectedOptions.length - testCount;

        const testTotalWidth =
          paddedTagWidths.slice(0, testCount).reduce((sum, w) => sum + w, 0) +
          (testCount - 1) * tagSpacing;

        let testPlusNWidth = 0;
        if (testHiddenCount > 0) {
          if (plusNRef.current) {
            plusNRef.current.textContent = `+${testHiddenCount}`;
            testPlusNWidth = plusNRef.current.offsetWidth + tagSpacing;
          }
        }

        const testTotalWidthWithPlusN = testTotalWidth + testPlusNWidth;
        const bufferSpace = 16;

        if (testTotalWidthWithPlusN <= containerWidth - bufferSpace) {
          count = testCount;
        } else {
          break;
        }
      }

      visibleTags = selectedOptions.slice(0, count);
      hiddenCount = selectedOptions.length - count;
    } else if (typeof maxTagCount === "number") {
      visibleTags = selectedOptions.slice(0, maxTagCount);
      hiddenCount = selectedOptions.length - visibleTags.length;
    }

    return (
      <div className="flex flex-1 items-center gap-2">
        <span className="pointer-events-none invisible absolute h-0 overflow-hidden">
          {selectedOptions.map((opt, idx) => (
            <span
              key={opt.value}
              ref={(el) => {
                tagRefs.current[idx] = el;
              }}
            >
              {opt.label}
            </span>
          ))}
          <span ref={plusNRef} className="text-muted-foreground">
            +0
          </span>
        </span>
        {visibleTags.map((opt) => (
          <div
            key={opt.value}
            className="bg-foreground/5 group flex flex-shrink-0 items-center rounded px-2 text-xs"
            style={{
              backgroundColor: opt.color ? `${opt.color}1A` : "",
              color: opt.color || undefined,
            }}
            title={opt.label}
          >
            {opt.label}
            <X
              className="text-muted-foreground hover:text-destructive ml-2 h-3 w-3 flex-shrink-0 cursor-pointer opacity-60 group-hover:opacity-100"
              onClick={(e) => {
                handleRemoveTag(e, opt.value);
              }}
              aria-label="移除"
            />
          </div>
        ))}
        {hiddenCount > 0 && (
          <span className="text-muted-foreground flex-shrink-0">
            +{hiddenCount}
          </span>
        )}
      </div>
    );
  };

  const hasSelectedValue = multiple
    ? Array.isArray(selectedOptions) && selectedOptions.length > 0
    : !!selectedOptions;

  return (
    <Popover
      open={open && !disabled}
      onOpenChange={(newOpen) => {
        if (!disabled) {
          setOpen(newOpen);
          onOpenChange?.(newOpen);
        }
      }}
      modal
    >
      <PopoverTrigger asChild>
        <div
          aria-expanded={open}
          className={cn(
            "border-foreground/20 flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border-[1px] px-3 py-[7px] text-xs",
            disabled && "cursor-not-allowed opacity-50",
            classNames,
            ariaInvalid && "border-destructive",
          )}
        >
          <div
            className="flex min-w-0 flex-1 items-center gap-2"
            ref={containerRef}
          >
            {multiple &&
            Array.isArray(selectedOptions) &&
            selectedOptions.length > 0 ? (
              renderTags()
            ) : (
              <span
                className={cn(
                  "block w-full max-w-full truncate",
                  placeholderClassName,
                )}
              >
                {!multiple && selectedOptions ? (
                  (selectedOptions as AsyncComboboxOption).label
                ) : (
                  <span className="text-foreground/40">{placeholder}</span>
                )}
              </span>
            )}
          </div>
          {allowClear && hasSelectedValue ? (
            <X
              className="text-muted-foreground hover:text-destructive bg-foreground/5 h-4 w-4 cursor-pointer rounded-full"
              onClick={handleClearAll}
              onPointerDown={(e) => {
                e.stopPropagation();
              }}
              aria-label="清除"
            />
          ) : (
            <ChevronsUpDown className="h-4 w-4 opacity-50" />
          )}
        </div>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          "w-[var(--radix-popover-trigger-width)] p-0",
          popoverClassName,
        )}
        align="start"
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="搜索选项..."
            className="placeholder:text-muted-foreground!"
            value={searchValue}
            onValueChange={setSearchValue}
            onBlur={() => {
              setSearchValue(searchValue.trim());
            }}
          />
          <CommandList ref={handleListRef}>
            {loading && options.length === 0 ? (
              <CommandEmpty>
                <div className="text-muted-foreground flex items-center justify-center gap-2 py-6 text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>搜索中...</span>
                </div>
              </CommandEmpty>
            ) : options.length === 0 ? (
              <CommandEmpty>{emptyText}</CommandEmpty>
            ) : (
              <CommandGroup>
                {completeOptions.map((option) => {
                  const isSelected = multiple
                    ? Array.isArray(value) && value.includes(option.value)
                    : value === option.value;
                  return (
                    <CommandItem
                      key={option.value}
                      value={`${option.label}:${option.value}`}
                      disabled={option.disabled}
                      onSelect={() => {
                        handleSelect(option.value);
                      }}
                      className={cn(
                        option.disabled && "cursor-not-allowed opacity-50",
                      )}
                    >
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                            className="flex-1 truncate text-left"
                            style={{ color: option.color || undefined }}
                          >
                            {option.label}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{option.label}</p>
                        </TooltipContent>
                      </Tooltip>
                      {isSelected ? <Check className="h-4 w-4" /> : null}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}

            {/* 加载更多触发器 */}
            {hasMore && !loading && options.length > 0 && (
              <div
                ref={loadMoreTriggerRef}
                className="text-muted-foreground flex items-center justify-center py-2 text-sm"
              >
                {loadingMore ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{loadingMoreText}</span>
                  </div>
                ) : (
                  <span className="text-xs opacity-60">滚动加载更多</span>
                )}
              </div>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

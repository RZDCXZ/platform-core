"use client";

import { Check, ChevronsUpDown, Plus, X, ChevronRight } from "lucide-react";
import { useState, useMemo, useRef, useEffect, useCallback } from "react";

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
import { cn } from "@/lib/utils";

export interface ControlledComboboxOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  color?: string; // Add color support
  children?: ControlledComboboxOption[]; // 支持树形结构
}

export interface ControlledComboboxProps {
  options: ControlledComboboxOption[];
  onChange?: (
    value: string | number | (string | number)[],
    option: ControlledComboboxOption | ControlledComboboxOption[] | null,
  ) => void;
  value?: string | number | (string | number)[];
  classNames?: string;
  placeholderClassName?: string; // placeholder样式
  searchAble?: boolean; // 是否支持搜索
  placeholder?: string;
  allowClear?: boolean; // 是否允许清除
  multiple?: boolean; // 是否多选
  maxTagCount?: number | "responsive"; // 支持固定值或响应式
  createAble?: boolean; // 是否可创建
  onCreateOption?: (
    inputValue: string,
  ) => ControlledComboboxOption | Promise<ControlledComboboxOption>; // 创建选项回调
  getLabelByValue?: (value: string) => string; // 通过 value 获取 label
  validateCreateValue?: (inputValue: string) => boolean; // 验证创建的值是否有效
  onOpenChange?: (open: boolean) => void; // 下拉框开关状态变化回调
  popoverClassName?: string; // 弹出层样式
  disabled?: boolean; // 是否禁用
  "aria-invalid"?: boolean; // 添加错误状态支持
  renderOption?: (option: ControlledComboboxOption) => React.ReactNode; // 自定义渲染选项
  renderValue?: (value: string | number) => React.ReactNode; // 自定义渲染选中值
  treeMode?: boolean; // 是否启用树形模式
}

export function ControlledCombobox({
  options,
  onChange,
  value,
  classNames,
  placeholderClassName,
  searchAble = false,
  placeholder,
  allowClear = false,
  multiple = false,
  maxTagCount = "responsive",
  getLabelByValue,
  createAble = false,
  onCreateOption,
  validateCreateValue,
  onOpenChange,
  popoverClassName,
  disabled = false,
  "aria-invalid": ariaInvalid,
  renderOption,
  renderValue,
  treeMode = false,
}: ControlledComboboxProps) {
  // 动态计算 placeholder：如果传入了就使用传入的，否则根据 createAble 决定
  const finalPlaceholder = useMemo(() => {
    if (placeholder !== undefined) {
      return placeholder;
    }
    return createAble ? "请输入，用回车来创建标签" : "请选择";
  }, [placeholder, createAble]);

  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tagWidths, setTagWidths] = useState<number[]>([]);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const plusNRef = useRef<HTMLSpanElement>(null);
  const [hoveredParent, setHoveredParent] = useState<string | number | null>(
    null,
  );

  // 扁平化树形结构为普通选项列表，并为子选项生成完整的标签
  const flattenTreeOptions = useMemo(() => {
    const flatten = (
      items: ControlledComboboxOption[],
    ): ControlledComboboxOption[] => {
      const result: ControlledComboboxOption[] = [];
      for (const item of items) {
        // 添加父级选项
        result.push(item);
        if (item.children) {
          // 为每个子选项生成完整的标签（父级/子级）
          const childOptions = item.children.map((child) => ({
            ...child,
            label: `${item.label}/${child.label}`,
          }));
          result.push(...childOptions);
        }
      }
      return result;
    };
    return flatten(options);
  }, [options]);
  // 获取标签的辅助函数，支持树形模式的"父级/子级"格式
  const getLabelByValueWithTree = useCallback(
    (val: string | number): string => {
      if (getLabelByValue) {
        return getLabelByValue(String(val));
      }
      // 使用扁平化的选项列表查找
      const baseOptions = treeMode ? flattenTreeOptions : options;
      const option = baseOptions.find((opt) => opt.value === val);
      return option?.label || String(val);
    },
    [getLabelByValue, treeMode, options, flattenTreeOptions],
  );

  // 获取完整的选项列表（包括动态创建的选项）
  const completeOptions = useMemo(() => {
    const baseOptions = treeMode ? flattenTreeOptions : options;
    if (!value) return baseOptions;
    const valueArr = Array.isArray(value) ? value : [value];
    const missingValues = valueArr.filter(
      (v) => !baseOptions.some((opt) => opt.value === v),
    );

    if (missingValues.length === 0) return baseOptions;

    const missingOptions: ControlledComboboxOption[] = missingValues.map(
      (v) => ({
        value: v,
        label: getLabelByValueWithTree(v),
        color: String(v),
        disabled: false,
      }),
    );

    return [...baseOptions, ...missingOptions];
  }, [options, value, getLabelByValueWithTree, treeMode, flattenTreeOptions]);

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

  // 当下拉框打开时，根据当前选中值设置正确的父级高亮状态
  useEffect(() => {
    if (open && treeMode && !searchValue && value) {
      const currentValue = value;
      const selectedOption = flattenTreeOptions.find(
        (opt) => opt.value === currentValue,
      );
      if (selectedOption?.label.includes("/")) {
        const parentLabel = selectedOption.label.split("/")[0];
        const parentOption = options.find((opt) => opt.label === parentLabel);
        if (parentOption) {
          setHoveredParent(parentOption.value);
        }
      }
    } else if (!open) {
      setHoveredParent(null);
    }
  }, [open, treeMode, searchValue, value, flattenTreeOptions, options]);

  // 获取当前选中项（多选/单选）
  const selectedOptions = useMemo(() => {
    if (multiple) {
      const valueArr = Array.isArray(value) ? value : [];
      return valueArr.map(
        (v) =>
          completeOptions.find((opt) => opt.value === v) || {
            value: v,
            label: getLabelByValueWithTree(v),
            color: String(v),
            disabled: false,
          },
      );
    }
    return completeOptions.find((opt) => opt.value === value) || null;
  }, [completeOptions, value, multiple, getLabelByValueWithTree]);

  useEffect(() => {
    if (!multiple || !Array.isArray(selectedOptions)) return;
    // 保证 tagRefs.current 长度和 selectedOptions 一致
    tagRefs.current = tagRefs.current.slice(0, selectedOptions.length);
    // 获取每个 tag 的实际宽度
    const widths = tagRefs.current.map((el) => el?.offsetWidth || 0);
    setTagWidths(widths);
  }, [selectedOptions, containerWidth, multiple]);

  // 处理选项选择
  const handleSelect = async (
    optionValue: string | number,
    isCreate = false,
  ) => {
    let option: ControlledComboboxOption;

    if (isCreate) {
      // 创建新选项
      if (onCreateOption) {
        option = await onCreateOption(String(optionValue));
      } else {
        option = {
          value: optionValue,
          label: getLabelByValue?.(String(optionValue)) || String(optionValue),
          color: String(optionValue),
          disabled: false,
        };
      }
    } else {
      const foundOption = completeOptions.find(
        (opt) => opt.value === optionValue,
      );
      if (!foundOption || foundOption.disabled) return;
      // 在树形模式下，检查是否是父类（有children的选项）
      if (treeMode && foundOption.children && foundOption.children.length > 0) {
        // 父类设置悬停状态用于显示子类
        setHoveredParent(optionValue);
        return;
      }

      option = foundOption;
    }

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
            label: getLabelByValueWithTree(v),
            color: String(v),
            disabled: false,
          },
      );

      onChange?.(newValue, allSelectedOptions);
    } else {
      onChange?.(option.value, option);
      setOpen(false);
    }
    setSearchValue(""); // 清空搜索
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
          label: getLabelByValueWithTree(v),
          color: String(v),
          disabled: false,
        },
    );

    onChange?.(newValue, remainingOptions);
  };

  // 检查是否可以创建新选项
  const canCreateNew = useMemo(
    () =>
      createAble &&
      searchValue &&
      !completeOptions.some(
        (opt) => opt.label.toLowerCase() === searchValue.toLowerCase(),
      ) &&
      (validateCreateValue ? validateCreateValue(searchValue) : true),
    [createAble, searchValue, completeOptions, validateCreateValue],
  );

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
      // 动态计算可用空间，考虑 +n 的实际宽度
      const tagSpacing = 8; // 标签之间的间距
      const tagPadding = 32; // 标签内部padding + 清除按钮宽度
      const paddedTagWidths = tagWidths.map((w) => w + tagPadding);
      let count = 0;

      // 尝试不同的可见标签数量，找到最佳组合
      for (let i = 0; i < selectedOptions.length; i++) {
        const testCount = i + 1;
        const testHiddenCount = selectedOptions.length - testCount;

        // 计算当前测试组合的总宽度（包括标签间距）
        const testTotalWidth =
          paddedTagWidths.slice(0, testCount).reduce((sum, w) => sum + w, 0) +
          (testCount - 1) * tagSpacing;

        // 如果有隐藏项，需要加上 +n 的宽度
        let testPlusNWidth = 0;
        if (testHiddenCount > 0) {
          // 临时更新 +n 文本来测量实际宽度
          if (plusNRef.current) {
            plusNRef.current.textContent = `+${testHiddenCount}`;
            testPlusNWidth = plusNRef.current.offsetWidth + tagSpacing; // 加上间距
          }
        }

        const testTotalWidthWithPlusN = testTotalWidth + testPlusNWidth;

        // 预留一些缓冲空间，确保不会溢出
        const bufferSpace = 16; // 预留缓冲空间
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
        {/* 用于测量宽度的隐藏 span */}
        <span className="pointer-events-none invisible absolute h-0 overflow-hidden">
          {selectedOptions.map((opt, idx) => {
            // 优先使用 getLabelByValue 获取标签显示文本
            const displayLabel = getLabelByValue
              ? getLabelByValue(String(opt.value))
              : opt.label;
            return (
              <span
                key={opt.value}
                ref={(el) => {
                  tagRefs.current[idx] = el;
                }}
              >
                {displayLabel}
              </span>
            );
          })}
          {/* 用于测量 +n 宽度的隐藏元素 */}
          <span ref={plusNRef} className="text-muted-foreground">
            +0
          </span>
        </span>
        {visibleTags.map((opt) => {
          // 优先使用 getLabelByValue 获取标签显示文本
          const displayLabel = getLabelByValue
            ? getLabelByValue(String(opt.value))
            : opt.label;
          return (
            <div
              key={opt.value}
              className="bg-foreground/5 group flex flex-shrink-0 items-center rounded px-2 text-xs"
              style={{
                backgroundColor: opt.color ? `${opt.color}1A` : "",
                color: opt.color || undefined,
              }}
              title={displayLabel}
            >
              {displayLabel}
              <X
                className="text-muted-foreground hover:text-destructive ml-2 h-3 w-3 flex-shrink-0 cursor-pointer opacity-60 group-hover:opacity-100"
                onClick={(e) => {
                  handleRemoveTag(e, opt.value);
                }}
                aria-label="移除"
              />
            </div>
          );
        })}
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
            "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border-[0.5px] px-3 py-2 text-sm",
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
                  renderValue ? (
                    renderValue(
                      (selectedOptions as ControlledComboboxOption).value,
                    )
                  ) : (
                    getLabelByValueWithTree(
                      (selectedOptions as ControlledComboboxOption).value,
                    )
                  )
                ) : (
                  <span className="text-placeholder">{finalPlaceholder}</span>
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
        <Command>
          {searchAble ? (
            <CommandInput
              placeholder="搜索选项..."
              className="placeholder:text-muted-foreground!"
              value={searchValue}
              onValueChange={setSearchValue}
              onBlur={() => {
                // 失去焦点时自动去除前后空格
                setSearchValue(searchValue.trim());
              }}
            />
          ) : null}
          <CommandList>
            <CommandEmpty>
              {canCreateNew ? "按回车创建新选项" : "未找到选项"}
            </CommandEmpty>
            {/* 创建新选项 */}
            {canCreateNew && (
              <CommandGroup>
                <CommandItem
                  value={`create-${searchValue}`}
                  onSelect={() => void handleSelect(searchValue, true)}
                  className="cursor-pointer text-blue-600"
                >
                  <Plus className="h-4 w-4" />
                  <span className="truncate">
                    创建 &ldquo;{searchValue}&rdquo;
                  </span>
                </CommandItem>
              </CommandGroup>
            )}

            {/* 树形模式选项 */}
            {treeMode && !searchValue ? (
              <div
                className="flex max-h-[200px]"
                onMouseLeave={() => {
                  if (!value) {
                    setHoveredParent(null);
                  }
                }}
              >
                <div className="flex-1">
                  <CommandGroup>
                    {options.map((option) => {
                      const hasChildren =
                        option.children && option.children.length > 0;
                      const isSelected = multiple
                        ? Array.isArray(value) && value.includes(option.value)
                        : value === option.value;
                      const isHovered = hoveredParent === option.value;

                      return (
                        <CommandItem
                          key={option.value}
                          value={`parent-${option.label}:${option.value}`}
                          disabled={option.disabled}
                          onSelect={() => {
                            if (!hasChildren) {
                              void handleSelect(option.value);
                            }
                          }}
                          onMouseEnter={() => setHoveredParent(option.value)}
                          className={cn(
                            "cursor-pointer",
                            option.disabled && "cursor-not-allowed opacity-50",
                            !hasChildren && "hover:bg-accent",
                            isHovered && "bg-accent",
                          )}
                        >
                          <div className="flex flex-1 items-center justify-between">
                            <span className="flex-1 truncate text-left">
                              {option.label}
                            </span>
                            <div className="flex items-center gap-1">
                              {hasChildren && (
                                <ChevronRight className="h-4 w-4 opacity-50" />
                              )}
                              {!hasChildren && isSelected ? (
                                <Check className="h-4 w-4" />
                              ) : null}
                            </div>
                          </div>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </div>
                {hoveredParent && (
                  <div className="border-border flex flex-1 flex-col border-l">
                    <div className="flex-1 overflow-y-auto">
                      <CommandGroup>
                        {options
                          .find((opt) => opt.value === hoveredParent)
                          ?.children?.map((child) => {
                            const isSelected = multiple
                              ? Array.isArray(value) &&
                                value.includes(child.value)
                              : value === child.value;

                            return (
                              <CommandItem
                                key={child.value}
                                value={`child-${child.label}:${child.value}`}
                                disabled={child.disabled}
                                onSelect={() => {
                                  void handleSelect(child.value);
                                }}
                                className={cn(
                                  "hover:bg-accent cursor-pointer",
                                  child.disabled &&
                                    "cursor-not-allowed opacity-50",
                                )}
                              >
                                <div className="flex flex-1 items-center justify-between">
                                  <span className="flex-1 truncate text-left">
                                    {child.label}
                                  </span>
                                  {isSelected ? (
                                    <Check className="ml-2 h-4 w-4" />
                                  ) : null}
                                </div>
                              </CommandItem>
                            );
                          })}
                      </CommandGroup>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* 普通模式选项 */
              <CommandGroup>
                {completeOptions
                  .filter((option) => {
                    if (!searchValue) return true;
                    return option.label
                      .toLowerCase()
                      .includes(searchValue.toLowerCase());
                  })
                  .map((option) => {
                    const isSelected = multiple
                      ? Array.isArray(value) && value.includes(option.value)
                      : value === option.value;
                    return (
                      <CommandItem
                        key={option.value}
                        value={`${option.label}:${option.value}`}
                        disabled={option.disabled}
                        onSelect={() => {
                          void handleSelect(option.value);
                        }}
                        className={cn(
                          option.disabled && "cursor-not-allowed opacity-50",
                        )}
                      >
                        {renderOption ? (
                          <div className="flex min-w-0 flex-1 items-center justify-between">
                            {renderOption(option)}
                            {isSelected ? (
                              <Check className="ml-2 h-4 w-4" />
                            ) : null}
                          </div>
                        ) : (
                          <>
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
                          </>
                        )}
                      </CommandItem>
                    );
                  })}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

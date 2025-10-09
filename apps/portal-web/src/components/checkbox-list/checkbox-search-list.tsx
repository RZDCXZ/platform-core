"use client";

/* eslint-disable @typescript-eslint/no-explicit-any -- 遗留问题 */

import { intersection, isArray, isEmpty, map, uniq } from "lodash";
import { Check, ChevronsUpDown, Search, X, XIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { ControlledInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

// CheckboxSearchListProps 支持泛型
interface CheckboxSearchListProps {
  onChange?: (value: string[]) => void;
  value?: string[] | string;
  label: string;
  options?: any[]; // 支持传入的选项
  labelProp?: string; // 动态支持选项的标签字段
  valueProp?: string; // 动态支持选项的值字段
  className?: string;
  disabled?: boolean; // 是否禁用
  placeholder?: string;
  maxTagCount?: number | "responsive"; // 支持固定值或响应式
  multiple?: boolean; // 是否多选
}

export function CheckboxSearchList({
  label,
  value = [],
  onChange,
  options = [],
  labelProp = "text",
  valueProp = "value",
  className,
  disabled,
  placeholder = "请选择",
  maxTagCount = "responsive",
  multiple = false,
}: CheckboxSearchListProps) {
  const normalizedValue = useMemo(
    () => (isArray(value) ? value : [value]),
    [value],
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [tagWidths, setTagWidths] = useState<number[]>([]);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const plusNRef = useRef<HTMLSpanElement>(null);

  const [open, setOpen] = useState(false);
  const [checkedOptions, setCheckedOptions] =
    useState<string[]>(normalizedValue);
  const [searchValue, setSearchValue] = useState("");

  const filterOptions = useMemo(() => {
    if (!searchValue) return options;
    return options.filter((opt) =>
      (opt[labelProp] as string)
        .toLocaleLowerCase()
        .includes(searchValue.toLocaleLowerCase()),
    );
  }, [searchValue, options, labelProp]);

  const computeCheckStatus = () => {
    const filterValues = map(filterOptions, valueProp);
    if (!filterValues.length) return false;

    const checkedCount = intersection(filterValues, checkedOptions).length;

    if (checkedCount === 0) return false;
    if (checkedCount === filterValues.length) return true;
    return "indeterminate";
  };

  const handleCheckAll = (checked: boolean) => {
    setCheckedOptions((prev) => {
      const filterValues = map(filterOptions, valueProp);
      if (checked) {
        return uniq([...prev, ...filterValues]) as string[];
      }
      return prev.filter((v) => !filterValues.includes(v));
    });
  };

  const handleCheckSingle = (checked: boolean, value: string) => {
    if (checked) {
      setCheckedOptions([...checkedOptions, value]);
    } else {
      setCheckedOptions(checkedOptions.filter((val) => String(val) !== value));
    }
  };

  // 单个 tag 移除
  const handleRemoveTag = (e: React.MouseEvent, tagValue: string | number) => {
    e.stopPropagation();

    const newValue = normalizedValue.filter((v) => v !== tagValue);
    setCheckedOptions(newValue);
    onChange?.(newValue);
  };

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

  useEffect(() => {
    if (!multiple) return;
    // 保证 tagRefs.current 长度和 selectedOptions 一致
    tagRefs.current = tagRefs.current.slice(0, normalizedValue.length);
    // 获取每个 tag 的实际宽度
    const widths = tagRefs.current.map((el) => el?.offsetWidth || 0);
    setTagWidths(widths);
  }, [normalizedValue, containerWidth, multiple]);

  useEffect(() => {
    setCheckedOptions(normalizedValue);
  }, [normalizedValue]);

  // 渲染 tag 列表
  const renderTags = () => {
    if (!multiple || normalizedValue.length === 0) {
      return null;
    }

    const isResponsive = maxTagCount === "responsive";

    const checked = options.filter((opt) =>
      normalizedValue.includes(opt[valueProp]),
    );
    let visibleTags = checked;
    let hiddenCount = 0;

    if (
      isResponsive &&
      containerWidth > 0 &&
      tagWidths.length === normalizedValue.length
    ) {
      // 动态计算可用空间，考虑 +n 的实际宽度
      const tagSpacing = 8; // 标签之间的间距
      const tagPadding = 32; // 标签内部padding + 清除按钮宽度
      const paddedTagWidths = tagWidths.map((w) => w + tagPadding);
      let count = 0;

      // 尝试不同的可见标签数量，找到最佳组合
      for (let i = 0; i < normalizedValue.length; i++) {
        const testCount = i + 1;
        const testHiddenCount = normalizedValue.length - testCount;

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

      visibleTags = checked.slice(0, count);
      hiddenCount = checked.length - count;
    } else if (typeof maxTagCount === "number") {
      visibleTags = checked.slice(0, maxTagCount);
      hiddenCount = checked.length - visibleTags.length;
    }
    return (
      <div className="flex flex-1 items-center gap-2">
        {/* 用于测量宽度的隐藏 span */}
        <span className="pointer-events-none invisible absolute h-0 overflow-hidden">
          {checked.map((opt, idx) => (
            <span
              key={opt[valueProp]}
              ref={(el) => {
                tagRefs.current[idx] = el;
              }}
            >
              {opt[labelProp]}
            </span>
          ))}
          {/* 用于测量 +n 宽度的隐藏元素 */}
          <span ref={plusNRef} className="text-muted-foreground">
            +0
          </span>
        </span>
        {visibleTags.map((opt) => (
          <div
            key={opt[valueProp]}
            className="bg-foreground/5 group flex flex-shrink-0 items-center rounded px-2 text-xs"
            style={{
              backgroundColor: opt.color ? `${opt.color}1A` : "",
              color: opt.color || undefined,
            }}
            title={opt[labelProp]}
          >
            {opt[labelProp]}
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

  return (
    <Sheet
      open={open}
      onOpenChange={() => {
        setCheckedOptions(normalizedValue);
        setOpen(false);
      }}
    >
      <SheetTrigger asChild>
        <div
          className={cn(
            "border-border h-8 w-full min-w-0 cursor-pointer rounded-lg border-[1px] px-3 py-[7px] text-xs",
            disabled && "cursor-not-allowed opacity-50",
            className,
          )}
        >
          <div
            className="flex size-full items-center justify-between gap-2"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(true);
            }}
          >
            <div className="text-foreground/60 flex flex-nowrap items-center justify-between gap-2 text-xs">
              <div>{label}</div>
              <span className="bg-separator mt-[1px] h-4 w-[0.5px]" />
            </div>
            <div
              className="flex min-w-0 flex-1 items-center gap-2"
              ref={containerRef}
            >
              {isEmpty(normalizedValue) ||
              normalizedValue.every((item) => !item) ? (
                <span className="text-foreground/40">{placeholder}</span>
              ) : multiple ? (
                renderTags()
              ) : (
                <span className={cn("block w-full max-w-full truncate")}>
                  {
                    options.find(
                      (opt) => opt[valueProp] === normalizedValue[0],
                    )?.[labelProp]
                  }
                </span>
              )}
            </div>
            {normalizedValue.length ? (
              <XIcon
                onClick={(e) => {
                  e.stopPropagation();
                  onChange?.([]);
                  setCheckedOptions([]);
                }}
                className="text-foreground"
                size={14}
              />
            ) : (
              <ChevronsUpDown className="h-4 w-4 opacity-50" />
            )}
          </div>
        </div>
      </SheetTrigger>
      <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[460px] rounded-none">
        <div className="flex h-full flex-col text-sm">
          <SheetHeader className="border-border border-b !p-0 !py-4">
            <SheetTitle className="!text-foreground/80 pl-4">
              {label}
            </SheetTitle>
          </SheetHeader>
          <div className="flex w-full grow flex-col gap-6 overflow-hidden pl-5 pt-5">
            <ControlledInput
              value={searchValue}
              placeholder="请输入"
              onChange={(e) => {
                setSearchValue(e.target.value);
              }}
              allowClear
              suffix={<Search size={16} />}
              classNames={{ wrapper: "mr-5" }}
            />
            {multiple && (
              <div className="flex flex-nowrap items-center gap-2">
                <Checkbox
                  className="!ring-0"
                  checked={computeCheckStatus()}
                  color="primary"
                  id="check-all"
                  onCheckedChange={handleCheckAll}
                />
                <Label htmlFor="check-all" className="font-normal">
                  全选
                </Label>
              </div>
            )}
            <div className="h-full grow overflow-y-auto">
              {multiple ? (
                <div className="flex flex-col gap-6">
                  {filterOptions.map((item) => {
                    return (
                      <div
                        className="flex flex-nowrap items-center gap-2"
                        key={item[valueProp]}
                      >
                        <Checkbox
                          checked={
                            checkedOptions.findIndex(
                              (val) => String(val) === String(item[valueProp]),
                            ) >= 0
                          }
                          id={item[valueProp]}
                          color="primary"
                          onCheckedChange={(checked) =>
                            handleCheckSingle(
                              checked as boolean,
                              String(item[valueProp]),
                            )
                          }
                        />
                        <Label
                          htmlFor={item[valueProp]}
                          className="font-normal"
                        >
                          {item[labelProp]}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <RadioGroup
                  className="flex flex-col gap-6"
                  value={checkedOptions[0] || ""}
                  onValueChange={(value) => {
                    setCheckedOptions([value]);
                  }}
                >
                  {filterOptions.map((item) => {
                    return (
                      <div
                        className="flex flex-nowrap items-center justify-between"
                        key={item[valueProp]}
                      >
                        <div className="flex items-center gap-2">
                          <RadioGroupItem
                            value={item[valueProp]}
                            id={item[valueProp]}
                          />
                          <Label
                            htmlFor={item[valueProp]}
                            className="font-normal"
                          >
                            {item[labelProp]}
                          </Label>
                        </div>

                        {checkedOptions.includes(item[valueProp]) && (
                          <button
                            type="button"
                            className="cursor-pointer rounded pr-5"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setCheckedOptions([]);
                            }}
                            aria-label="取消选择"
                          >
                            <X size={16} className="text-gray-500" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </RadioGroup>
              )}
            </div>
          </div>

          <div className="border-border flex flex-none justify-end gap-4 border-t px-5 py-3">
            <Button
              className="rounded-lg"
              color="primary"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onChange?.(checkedOptions);
                setOpen(false);
              }}
              size="sm"
            >
              <Check size={16} />
              确定
            </Button>
            <Button
              className="rounded-lg"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCheckedOptions(normalizedValue);
                setOpen(false);
              }}
              size="sm"
            >
              <XIcon size={16} />
              取消
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

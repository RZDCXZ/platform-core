import { isNumber } from "lodash";
import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { calculatePagination } from "./helpers";

export type PaginationMode = "wide" | "compact" | "auto";

export interface ControlledPaginationProps {
  disabled?: boolean;
  current?: number;
  pageSize?: number;
  total?: number;
  pageSizeOptions?: number[];
  showTotal?: boolean;
  showSizeChanger?: boolean;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
  /** 显示模式：wide(宽版) | compact(窄版) | auto(自动响应式，默认) */
  mode?: PaginationMode;
}

function ControlledPagination({
  disabled,
  current = 0,
  pageSize = 10,
  total = 0,
  pageSizeOptions = [5, 10, 20, 50, 100],
  showTotal = true,
  showSizeChanger,
  onPageChange,
  mode = "auto",
}: ControlledPaginationProps) {
  const [pages, pageCount] = useMemo(() => {
    const { visiblePages, totalPages } = calculatePagination({
      currentPage: current,
      pageSize,
      total,
      maxVisiblePages: 5,
    });
    return [visiblePages.length > 0 ? visiblePages : [1], totalPages];
  }, [current, pageSize, total]);

  const pageSizeOptionsFormatted = useMemo(
    () =>
      pageSizeOptions.map((size) => ({
        value: size.toString(),
        label: `${size} 条/页`,
      })),
    [pageSizeOptions],
  );

  // 页码跳转输入框
  const [inputValue, setInputValue] = useState("");
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // 只允许数字
    const val = e.target.value.replace(/[^\d]/g, "");
    setInputValue(val);
  };
  const handleInputConfirm = () => {
    if (!inputValue) return;
    let page = Number(inputValue);
    if (isNaN(page)) return;
    page = Math.max(1, Math.min(page, pageCount));
    if (page - 1 !== current) {
      onPageChange?.(page - 1, pageSize);
    }
    setInputValue("");
  };

  return (
    <div className="flex items-center justify-end gap-1">
      {showTotal ? (
        <div className="whitespace-nowrap px-2 text-xs">共 {total} 条</div>
      ) : null}

      <div className="flex items-center gap-1">
        {/* 首页按钮 */}
        <Button
          disabled={current === 0 || disabled}
          onClick={() => {
            onPageChange?.(0, pageSize);
          }}
          size="sm"
          variant="outline"
          className="border-input/50 h-8 w-8 rounded bg-transparent p-0 shadow-none"
        >
          <ChevronFirst className="size-3" />
        </Button>
        {/* 上一页按钮 - wide 模式不显示，auto 模式响应式显示 */}
        {mode !== "wide" && (
          <div className={mode === "auto" ? "@5xl:hidden" : undefined}>
            <Button
              disabled={current === 0 || disabled}
              onClick={() => {
                onPageChange?.(current - 1, pageSize);
              }}
              size="sm"
              variant="outline"
              className="border-input/50 h-8 w-8 rounded bg-transparent p-0 shadow-none"
            >
              <ChevronLeft className="size-3" />
            </Button>
          </div>
        )}
        {/* 页码按钮 - compact 模式不显示，auto 模式响应式显示 */}
        {mode !== "compact" &&
          pages.map((page, index) => (
            <div
              key={`${index + 1}`}
              className={mode === "auto" ? "hidden @5xl:block" : undefined}
            >
              <Button
                color={current === Number(page) - 1 ? "primary" : undefined}
                disabled={!isNumber(page) || disabled}
                onClick={() => {
                  onPageChange?.(Number(page) - 1, pageSize);
                }}
                size="sm"
                variant={current === Number(page) - 1 ? "default" : "outline"}
                className={`border-input/50 h-8 w-8 rounded p-0 text-xs font-medium shadow-none ${
                  current === Number(page) - 1
                    ? "bg-primary text-primary-foreground"
                    : "bg-transparent"
                }`}
              >
                {page}
              </Button>
            </div>
          ))}
        {/* 跳转页码输入框 - compact 模式不显示，auto 模式响应式显示 */}
        {mode !== "compact" && (
          <div className={mode === "auto" ? "hidden @5xl:block" : undefined}>
            <Input
              className="placeholder:text-placeholder! border-input/50 disabled:bg-muted-foreground/10 text-xs! focus-visible:border-input/50 h-8 w-16 rounded bg-transparent px-2 py-0 text-center shadow-none outline-none focus-visible:ring-0"
              placeholder="请输入"
              value={inputValue}
              disabled={disabled || pageCount <= 1}
              onChange={handleInputChange}
              onBlur={handleInputConfirm}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleInputConfirm();
                }
              }}
              inputMode="numeric"
            />
          </div>
        )}
        {/* 下一页按钮 - wide 模式不显示，auto 模式响应式显示 */}
        {mode !== "wide" && (
          <div className={mode === "auto" ? "@5xl:hidden" : undefined}>
            <Button
              disabled={current + 1 >= pageCount || disabled}
              onClick={() => {
                onPageChange?.(current + 1, pageSize);
              }}
              size="sm"
              variant="outline"
              className="border-input/50 h-8 w-8 rounded bg-transparent p-0 shadow-none"
            >
              <ChevronRight className="size-3" />
            </Button>
          </div>
        )}
        {/* 末页按钮 */}
        <Button
          aria-label="pagination-last"
          disabled={current + 1 >= pageCount || disabled}
          onClick={() => {
            onPageChange?.(pageCount - 1, pageSize);
          }}
          size="sm"
          variant="outline"
          className="border-input/50 h-8 w-8 rounded bg-transparent p-0 shadow-none"
        >
          <ChevronLast className="size-3" />
        </Button>
      </div>

      {/* 每页条数选择器 - compact 模式不显示，auto 模式响应式显示 */}
      {showSizeChanger && mode !== "compact" ? (
        <div className={mode === "auto" ? "hidden @5xl:block" : undefined}>
          <Select
            value={pageSize.toString()}
            onValueChange={(value) => {
              if (typeof value === "string" || typeof value === "number") {
                onPageChange?.(0, Number(value));
              }
            }}
          >
            <SelectTrigger className="h-8! border-input/50 min-w-24 rounded px-3 text-xs font-normal shadow-none">
              <SelectValue
                placeholder={
                  pageSizeOptionsFormatted.find(
                    ({ value }) => value === pageSize.toString(),
                  )?.label
                }
              />
            </SelectTrigger>
            <SelectContent side="top">
              {pageSizeOptionsFormatted.map(({ label, value }) => (
                <SelectItem key={value} value={value} className="text-xs">
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
    </div>
  );
}

ControlledPagination.displayName = "ControlledPagination";
export default ControlledPagination;

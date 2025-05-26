import { lodash } from "@repo/ts-utils/lodash";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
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

export interface ControlledPaginationProps {
  disabled?: boolean;
  current?: number;
  pageSize?: number;
  total?: number;
  pageSizeOptions?: number[];
  showTotal?: boolean;
  showSizeChanger?: boolean;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
}

function ControlledPagination({
  disabled,
  current = 0,
  pageSize = 10,
  total = 0,
  pageSizeOptions = [10, 20, 50, 100],
  showTotal,
  showSizeChanger,
  onPageChange,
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
    <div className="flex flex-wrap items-center justify-end gap-1 px-5 pb-5 pt-3">
      {showTotal ? (
        <div className="whitespace-nowrap px-2 text-xs">共 {total} 条</div>
      ) : null}

      <div className="flex items-center gap-1">
        <Button
          disabled={current === 0 || disabled}
          onClick={() => {
            onPageChange?.(current - 1, pageSize);
          }}
          size="sm"
          variant="outline"
          className="border-input/50 h-8 w-8 rounded bg-transparent p-0 shadow-none"
        >
          <ChevronsLeft className="size-3" />
        </Button>
        {pages.map((page, index) => (
          <Button
            key={`${index + 1}`}
            color={current === Number(page) - 1 ? "primary" : undefined}
            disabled={!lodash.isNumber(page) || disabled}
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
        ))}
        {/* 跳转页码输入框 */}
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
        <Button
          aria-label="pagination-next"
          disabled={current + 1 >= pageCount || disabled}
          onClick={() => {
            onPageChange?.(current + 1, pageSize);
          }}
          size="sm"
          variant="outline"
          className="border-input/50 h-8 w-8 rounded bg-transparent p-0 shadow-none"
        >
          <ChevronsRight className="size-3" />
        </Button>
      </div>

      {showSizeChanger ? (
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
      ) : null}
    </div>
  );
}

ControlledPagination.displayName = "ControlledPagination";
export default ControlledPagination;

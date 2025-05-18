import { lodash } from "@repo/ts-utils/lodash";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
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

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 px-5 pb-5 pt-3">
      {showTotal ? (
        <div className="whitespace-nowrap">共 {total} 条</div>
      ) : null}

      <div className="flex items-center gap-2">
        <Button
          disabled={current === 0 || disabled}
          onClick={() => {
            onPageChange?.(current - 1, pageSize);
          }}
          size="sm"
        >
          <ChevronLeft size={16} />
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
          >
            {page}
          </Button>
        ))}
        <Button
          aria-label="pagination-next"
          disabled={current + 1 >= pageCount || disabled}
          onClick={() => {
            onPageChange?.(current + 1, pageSize);
          }}
          size="sm"
        >
          <ChevronRight size={16} />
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
          <SelectTrigger className="h-8 w-fit">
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
              <SelectItem key={value} value={value}>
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

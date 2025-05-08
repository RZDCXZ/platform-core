import { lodash } from "@repo/ts-utils/lodash";
import { forwardRef, useMemo } from "react";

import { calculatePagination } from "../../helpers";
import { Button } from "../button";
import { ChevronLeft, ChevronRight } from "../icons";
import { Join } from "../join";
import { Select } from "../select";

import type { JoinProps } from "../join";
import type { ReactElement } from "react";

export type PaginationProps = JoinProps & {
  disabled?: boolean;
  current?: number;
  pageSize?: number;
  total?: number;
  pageSizeOptions?: number[];
  showTotal?: boolean;
  showSizeChanger?: boolean;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
};

const Pagination = forwardRef<HTMLInputElement, PaginationProps>(
  (
    {
      disabled,
      current = 0,
      pageSize = 10,
      total = 0,
      pageSizeOptions = [10, 20, 50, 100],
      showTotal,
      showSizeChanger,
      onPageChange,
    },
    ref,
  ): ReactElement => {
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
      <div
        className="ui-flex ui-flex-wrap ui-items-center ui-justify-end ui-gap-2 ui-px-5 ui-pb-5 ui-pt-3"
        ref={ref}
      >
        {showTotal ? (
          <div className="ui-whitespace-nowrap">共 {total} 条</div>
        ) : null}

        <Join>
          <Button
            aria-label="pagination-prev"
            className="ui-join-item"
            disabled={current === 0 || disabled}
            onClick={() => {
              onPageChange?.(current - 1, pageSize);
            }}
            size="sm"
            startIcon={<ChevronLeft size={16} />}
          />
          {pages.map((page, index) => (
            <Button
              active={current === Number(page) - 1}
              className="ui-join-item"
              color={current === Number(page) - 1 ? "primary" : undefined}
              disabled={!lodash.isNumber(page) || disabled}
              key={`${index + 1}`}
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
            className="ui-join-item"
            disabled={current + 1 >= pageCount || disabled}
            onClick={() => {
              onPageChange?.(current + 1, pageSize);
            }}
            size="sm"
            startIcon={<ChevronRight size={16} />}
          />
        </Join>
        {showSizeChanger ? (
          <Select
            canCreate={false}
            className="ui-w-32 ui-whitespace-nowrap"
            isDisabled={disabled}
            menuPosition="fixed"
            onChange={(value) => {
              if (typeof value === "string" || typeof value === "number") {
                onPageChange?.(0, Number(value));
              }
            }}
            options={pageSizeOptionsFormatted}
            size="sm"
            value={pageSize.toString()}
          />
        ) : null}
      </div>
    );
  },
);

Pagination.displayName = "Pagination";
export default Pagination;

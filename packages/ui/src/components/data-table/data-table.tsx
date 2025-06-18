"use client";

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { forwardRef, useImperativeHandle, useState } from "react";

import { cn } from "../../helpers";
import { ChevronDownIcon, ChevronsUpDownIcon, ChevronUpIcon } from "../icons";
import { LoadingOverlay } from "../loading";
import { Pagination } from "../pagination";
import {
  Table,
  TableBody,
  TableHead,
  TableRow,
  type TableProps,
} from "../table";
import TableHeader from "../table/table-header";
import { Tooltip } from "../tooltip";

import type {
  ColumnDef,
  PaginationState,
  SortingState,
  Table as TableType,
} from "@tanstack/react-table";
import type { ForwardedRef } from "react";

export type DataTableProps<TData, TValue> = TableProps & {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  loading?: boolean;
  showPagination?: boolean;
  allowScroll?: boolean;
  fixedHeader?: boolean;
};

export interface TableInstaceProps<TData> {
  table: TableType<TData>;
}

const DataTable = forwardRef(
  (
    {
      columns,
      data,
      loading = false,
      className,
      showPagination = true,
      allowScroll = true,
      fixedHeader = true,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The DataTable component is generic and can accept any type of data.
    }: DataTableProps<any, any>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The DataTable component is generic and can accept any type of data.
    ref: ForwardedRef<TableInstaceProps<any>>,
  ) => {
    const [pagination, setPagination] = useState<PaginationState>({
      pageIndex: 0,
      pageSize: 10,
    });
    const [sorting, setSorting] = useState<SortingState>([]);

    const table = useReactTable({
      data,
      columns,
      getCoreRowModel: getCoreRowModel(),
      getSortedRowModel: getSortedRowModel(),
      onSortingChange: setSorting,
      getPaginationRowModel: showPagination
        ? getPaginationRowModel()
        : undefined,
      onPaginationChange: showPagination ? setPagination : undefined,
      enableMultiSort: true,
      enableSortingRemoval: true,
      sortDescFirst: false,
      state: {
        pagination: showPagination ? pagination : undefined,
        sorting,
      },
    });

    useImperativeHandle(ref, () => ({ table }));

    return (
      <div
        className={cn("ui-flex ui-flex-col ui-h-full", className)}
        data-cy="data-table"
      >
        {/* Outer horizontal scroll container - scrollbar will appear at viewport bottom */}
        <div
          className={cn("ui-flex-1 ui-min-h-0 ui-flex ui-flex-col", {
            "ui-overflow-x-scroll": allowScroll, // Force horizontal scrollbar to always show
          })}
        >
          <LoadingOverlay
            className="ui-w-full ui-flex-1 ui-min-h-0 ui-flex ui-flex-col"
            isLoading={loading}
            overlayClassName="!ui-bg-white/50"
            overlayText="加载中..."
          >
            {/* Inner vertical scroll container - only for table content */}
            <div className="ui-flex-1 ui-overflow-y-auto ui-min-h-0">
              <Table className="ui-rounded-box ui-min-w-full">
                <TableHeader
                  className={cn("ui-bg-black/5", {
                    "ui-sticky ui-top-0 ui-z-10": fixedHeader,
                  })}
                >
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableHead key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <span
                          className="ui-text-sm ui-font-medium ui-text-base-content/80 cursor-pointer"
                          key={header.id}
                          onClick={
                            header.column.columnDef.enableSorting
                              ? header.column.getToggleSortingHandler()
                              : () => null
                          }
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                          {header.column.getCanSort() &&
                            header.column.columnDef.enableSorting === true &&
                            (() => {
                              switch (header.column.getIsSorted()) {
                                case "asc":
                                  return (
                                    <Tooltip
                                      message="点击降序"
                                      position="bottom"
                                    >
                                      <ChevronUpIcon className="ui-inline-block ui-w-7 ui-pl-2" />
                                    </Tooltip>
                                  );
                                case "desc":
                                  return (
                                    <Tooltip
                                      message="取消排序"
                                      position="bottom"
                                    >
                                      <ChevronDownIcon className="ui-inline-block ui-w-7 ui-pl-2" />
                                    </Tooltip>
                                  );
                                default:
                                  return (
                                    <Tooltip
                                      message="点击排序"
                                      position="bottom"
                                    >
                                      <ChevronsUpDownIcon className="ui-inline-block ui-w-6 ui-pl-2" />
                                    </Tooltip>
                                  );
                              }
                            })()}
                        </span>
                      ))}
                    </TableHead>
                  ))}
                </TableHeader>
                <TableBody
                  className="ui-min-h-20 ui-w-full"
                  data-cy="table-body"
                >
                  {table.getRowModel().rows.map((row) => (
                    <TableRow
                      className="ui-cursor-pointer hover:ui-bg-base-200/40"
                      key={row.id}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <div className="ui-whitespace-nowrap" key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </div>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {table.getRowCount() === 0 && (
              <div className="ui-flex ui-h-20 ui-items-center ui-justify-center">
                暂无数据
              </div>
            )}
          </LoadingOverlay>
        </div>
        {showPagination ? (
          <Pagination
            current={table.getState().pagination.pageIndex}
            onPageChange={(index: number, size: number) => {
              table.setPageIndex(index);
              table.setPageSize(size);
            }}
            pageSize={table.getState().pagination.pageSize}
            showSizeChanger
            showTotal
            total={table.getRowCount()}
          />
        ) : null}
      </div>
    );
  },
);

DataTable.displayName = "DataTable";

export default DataTable;

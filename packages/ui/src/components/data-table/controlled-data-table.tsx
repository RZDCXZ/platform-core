"use client";

import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  type ForwardedRef,
} from "react";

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
import { TableContext } from "./types";

import type {
  ColumnDef,
  RowData,
  SortingState,
  Table as TableType,
} from "@tanstack/react-table";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- The table component is generic and can accept any data type
  interface TableMeta<TData extends RowData> {
    updateData: (rowIndex: number, columnId: string, value: unknown) => void;
    context: TableContext;
  }
}

export type ControlledDataTableProps<TData, TValue> = TableProps & {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  loading?: boolean;
  showPagination?: boolean;
  total?: number;
  pageSize?: number;
  pageIndex?: number;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
  onSortChange?: (sorting: SortingState) => void;
  sorting?: SortingState;
  tableScroll?: boolean; // 这是一个临时解决方案，处理可编辑表格的滚动问题
  context?: TableContext;
};

export interface TableInstaceProps<TData> {
  table: TableType<TData>;
}

const ControlledDataTable = forwardRef(
  (
    {
      columns,
      data,
      loading = false,
      className,
      total,
      pageSize,
      pageIndex,
      onPageChange,
      onSortChange,
      sorting,
      showPagination = true,
      tableScroll = true,
      context,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The table component is generic and can accept any data type
    }: ControlledDataTableProps<any, any>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The table component is generic and can accept any data type
    ref: ForwardedRef<TableInstaceProps<any>>,
  ) => {
    const [localData, setLocalData] = useState(data);

    const table = useReactTable({
      data: localData,
      rowCount: total,
      columns,
      defaultColumn: {
        enableSorting: false,
        sortUndefined: "last",
        size: undefined, // 去掉默认的150px列宽
      },
      getCoreRowModel: getCoreRowModel(),
      getSortedRowModel: getSortedRowModel(),
      manualPagination: true,
      manualSorting: true, // 启用服务端排序
      enableMultiSort: false,
      enableSortingRemoval: true,
      sortDescFirst: false,
      state: { sorting },
      onSortingChange: (updater) => {
        const newSorting =
          typeof updater === "function" ? updater(sorting ?? []) : updater;
        onSortChange?.(newSorting);
      },
      meta: {
        updateData: (rowIndex: number, columnId: string, value: unknown) => {
          const newData = localData.map(
            (row: Record<string, unknown>, index: number) => {
              if (index === rowIndex) {
                return {
                  ...row,
                  [columnId]: value,
                };
              }
              return row;
            },
          );
          setLocalData(newData);
        },
        context: context || {},
      },
    });

    useImperativeHandle(ref, () => ({ table }));

    useEffect(() => {
      setLocalData(data);
    }, [data]);

    return (
      <div
        className={cn("ui-flex ui-flex-col ui-h-full", className)}
        data-cy="data-table"
      >
        <LoadingOverlay
          className="ui-w-full ui-flex-1 ui-overflow-auto"
          isLoading={loading}
          overlayClassName="!ui-bg-white/50"
          overlayText="加载中..."
        >
          <div
            className={cn("", {
              "ui-h-full": table.getRowCount() > 0,
              "ui-overflow-x-auto": tableScroll,
            })}
          >
            <Table className="ui-rounded-box">
              <TableHeader className="ui-bg-black/5">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableHead key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <span
                        className="ui-text-sm ui-font-medium ui-text-base-content/80 cursor-pointer"
                        key={header.id}
                        onClick={
                          header.column.getCanSort()
                            ? header.column.getToggleSortingHandler()
                            : undefined
                        }
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                        {header.column.getCanSort() &&
                          (() => {
                            switch (header.column.getIsSorted()) {
                              case "asc":
                                return (
                                  <Tooltip message="点击降序" position="bottom">
                                    <ChevronUpIcon className="ui-inline-block ui-w-7 ui-pl-2" />
                                  </Tooltip>
                                );
                              case "desc":
                                return (
                                  <Tooltip message="取消排序" position="bottom">
                                    <ChevronDownIcon className="ui-inline-block ui-w-7 ui-pl-2" />
                                  </Tooltip>
                                );
                              default:
                                return (
                                  <Tooltip message="点击排序" position="bottom">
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
              <TableBody className="ui-min-h-20 ui-w-full" data-cy="table-body">
                {table.getRowModel().rows.map((row) => (
                  <TableRow
                    className="ui-cursor-pointer hover:ui-bg-base-200/40"
                    key={row.id}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const cellWidth = cell.column.columnDef.size
                        ? `${cell.column.columnDef.size}px`
                        : undefined;

                      return (
                        <div
                          className="ui-whitespace-nowrap"
                          key={cell.id}
                          style={{
                            width: cellWidth,
                            maxWidth: cellWidth,
                            minWidth: cellWidth,
                          }}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </div>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {table.getRowCount() === 0 && (
            <div className="ui-h-20 ui-flex ui-justify-center ui-items-center">
              暂无数据
            </div>
          )}
        </LoadingOverlay>
        {showPagination ? (
          <Pagination
            current={pageIndex}
            onPageChange={onPageChange}
            pageSize={pageSize}
            showSizeChanger
            showTotal
            total={total}
          />
        ) : null}
      </div>
    );
  },
);

ControlledDataTable.displayName = "ControlledDataTable";

export default ControlledDataTable;

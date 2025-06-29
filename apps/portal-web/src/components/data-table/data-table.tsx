"use client";

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronDownIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
} from "lucide-react";
import { useImperativeHandle, useState } from "react";

import { ControlledPagination } from "@/components/controlled-pagination";
import { LoadingOverlay } from "@/components/loading";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import type {
  ColumnDef,
  PaginationState,
  SortingState,
  Table as TableType,
} from "@tanstack/react-table";

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  loading?: boolean;
  showPagination?: boolean;
  allowScroll?: boolean;
  className?: string;
  toolbarComponent?: React.ComponentType<{
    table?: TableType<TData>;
    pagination?: React.ReactNode;
  }>;
  fixedHeader?: boolean;
}

export interface TableInstaceProps<TData> {
  table: TableType<TData>;
}

function DataTable({
  ref,
  columns,
  data,
  loading = false,
  className,
  showPagination = true,
  toolbarComponent: DataTableToolbar,
  fixedHeader = true,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The DataTable component is generic and can accept any type of data.
}: DataTableProps<any, any> & {
  ref?: React.RefObject<unknown>;
}) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    defaultColumn: {
      enableSorting: false,
      sortUndefined: "last",
      size: undefined, // 去掉默认的150px列宽
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    getPaginationRowModel: showPagination ? getPaginationRowModel() : undefined,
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

  const paginationComponent = showPagination ? (
    <ControlledPagination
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
  ) : null;

  return (
    <div className={cn("flex h-full flex-col", className)}>
      {DataTableToolbar ? (
        <DataTableToolbar table={table} pagination={paginationComponent} />
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col overflow-x-auto">
        <LoadingOverlay
          className="min-h-0 flex-1 overflow-y-auto"
          isLoading={loading}
          overlayClassName="bg-white/50!"
          overlayText="加载中..."
        >
          <Table className="rounded-box min-w-full">
            <TableHeader
              className={cn(
                "[&_tr]:border-separator bg-background sticky top-0 z-10 h-[52px] [&_tr]:border-b-[0.5px]",
                {
                  "bg-background sticky top-0 z-10": fixedHeader,
                },
              )}
            >
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="p-4">
                      <span
                        className="text-foreground/60 cursor-pointer text-sm font-medium"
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
                            // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check -- getCanSort 做保障
                            switch (header.column.getIsSorted()) {
                              case "asc":
                                return (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <ChevronUpIcon className="inline-block w-7 pl-2" />
                                    </TooltipTrigger>
                                    <TooltipContent>点击降序</TooltipContent>
                                  </Tooltip>
                                );
                              case "desc":
                                return (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <ChevronDownIcon className="inline-block w-7 pl-2" />
                                    </TooltipTrigger>
                                    <TooltipContent>点击升序</TooltipContent>
                                  </Tooltip>
                                );
                              default:
                                return (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <ChevronsUpDownIcon className="inline-block w-7 pl-2" />
                                    </TooltipTrigger>
                                    <TooltipContent>点击排序</TooltipContent>
                                  </Tooltip>
                                );
                            }
                          })()}
                      </span>
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody
              className="[&_tr]:border-separator min-h-20 w-full [&_tr]:border-b-[0.5px]"
              data-cy="table-body"
            >
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const cellWidth = cell.column.columnDef.size
                        ? `${cell.column.columnDef.size}px`
                        : undefined;

                      return (
                        <TableCell
                          className="whitespace-nowrap p-4"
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
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </LoadingOverlay>
      </div>
      {showPagination ? (
        <div className="flex-none border-t px-5 pb-5 pt-3">
          {paginationComponent}
        </div>
      ) : null}
    </div>
  );
}

DataTable.displayName = "DataTable";

export default DataTable;

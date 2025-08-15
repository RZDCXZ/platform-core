"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useRef, useEffect, useState } from "react";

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
import { cn } from "@/lib/utils";

import { type ColumnDef, type TableColumnConfig } from "./types";
import {
  useTableColumnWidths,
  calculateColumnWidths,
} from "./use-table-column-widths";

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  loading?: boolean;
  pageIndex?: number;
  pageSize?: number;
  total?: number;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
  showPagination?: boolean;
  showTotal?: boolean;
  toolbarComponent?: React.ComponentType<{
    pagination?: React.ReactNode;
  }>;
  className?: string;
  defaultColumn?: TableColumnConfig;
}

export function DataTable<TData>({
  columns: cols,
  data,
  loading = false,
  pageIndex = 0,
  pageSize = 20,
  total = 0,
  onPageChange,
  showPagination = true,
  showTotal = true,
  toolbarComponent: ToolbarComponent,
  className,
  defaultColumn = {
    size: "fit-content",
    minSize: 32,
    maxSize: 320,
    grow: true,
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- columns may have mixed value types
}: DataTableProps<TData, any>) {
  const loadingOverlayContainerRef = useRef<HTMLDivElement>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>();
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const [isLayoutFixed, setIsLayoutFixed] = useState(false);

  // 使用 hook 合并列配置（默认配置、预设配置、用户配置）
  const columns = useTableColumnWidths(cols, defaultColumn);
  const skipRecalculate = columns.every((column) => column.grow === true);

  // 获取列的样式对象
  const getColumnStyle = (column: ColumnDef<TData>, index?: number) => {
    // 如果已经计算过列宽，使用固定宽度
    if (isLayoutFixed && index !== undefined) {
      const columnId = column.id || `col-${index}`;
      const fixedWidth = columnWidths[columnId];
      if (fixedWidth) {
        return {
          width: `${fixedWidth}px`,
        };
      }
    }

    // 初始渲染时的样式
    const width = column.size;
    const minWidth = column.minSize;
    const maxWidth = column.maxSize;

    return {
      width: width
        ? typeof width === "number"
          ? `${width}px`
          : width
        : undefined,
      minWidth: minWidth ? `${minWidth}px` : undefined,
      maxWidth: maxWidth ? `${maxWidth}px` : undefined,
    };
  };

  // 监听容器宽度变化
  useEffect(() => {
    if (skipRecalculate) return;

    const updateWidth = () => {
      if (tableContainerRef.current) {
        const newWidth = tableContainerRef.current.offsetWidth;
        setContainerWidth((prevWidth) => {
          // 如果宽度变化了，重置布局状态以触发重新计算
          if (prevWidth && prevWidth !== newWidth) {
            setIsLayoutFixed(false);
          }
          return newWidth;
        });
      }
    };

    updateWidth();

    // 使用 ResizeObserver 监听容器尺寸变化
    if (tableContainerRef.current && window.ResizeObserver) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width } = entry.contentRect;
          setContainerWidth((prevWidth) => {
            // 如果宽度变化了，重置布局状态以触发重新计算
            if (prevWidth && prevWidth !== width) {
              setIsLayoutFixed(false);
            }
            return width;
          });
        }
      });

      resizeObserver.observe(tableContainerRef.current);

      return () => {
        resizeObserver.disconnect();
      };
    }

    // 兜底方案：如果不支持 ResizeObserver，使用 window resize
    const handleResize = () => updateWidth();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [skipRecalculate]);

  // 在表格渲染后获取实际列宽并重新计算
  useEffect(() => {
    if (skipRecalculate) return;

    if (!tableContainerRef.current || !containerWidth || isLayoutFixed) return;

    // 使用 requestAnimationFrame 确保 DOM 已经渲染
    const rafId = requestAnimationFrame(() => {
      const table = tableContainerRef.current?.querySelector("table");
      if (!table) return;

      // 获取所有表头单元格
      const headerCells = table.querySelectorAll("thead th");
      if (headerCells.length === 0) return;

      // 测量每列的自然宽度
      const measuredWidths: number[] = [];
      headerCells.forEach((cell) => {
        measuredWidths.push(Math.floor(cell.getBoundingClientRect().width));
      });

      // 使用 calculateColumnWidths 函数计算最终列宽
      const calculatedWidths = calculateColumnWidths(
        columns,
        measuredWidths,
        containerWidth,
      );

      // 设置计算后的列宽
      setColumnWidths(calculatedWidths);
      setIsLayoutFixed(true);
    });

    return () => cancelAnimationFrame(rafId);
  }, [columns, containerWidth, isLayoutFixed, skipRecalculate]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    rowCount: total,
    state: {
      pagination: {
        pageIndex,
        pageSize,
      },
    },
  });

  const paginationComponent = showPagination ? (
    <ControlledPagination
      current={pageIndex}
      onPageChange={onPageChange}
      pageSize={pageSize}
      showSizeChanger
      showTotal={showTotal}
      total={total}
    />
  ) : null;

  return (
    <div className={cn("flex h-full flex-col", className)}>
      {ToolbarComponent && (
        <ToolbarComponent pagination={paginationComponent} />
      )}

      <div
        className="flex min-h-0 flex-1 flex-col"
        ref={loadingOverlayContainerRef}
      >
        <LoadingOverlay
          className="min-h-0 flex-1"
          isLoading={loading}
          overlayClassName="bg-white/50!"
          overlayText="加载中..."
        >
          <div
            className="relative h-full w-full overflow-auto"
            ref={tableContainerRef}
          >
            <Table
              className="rounded-box min-w-full"
              style={{ tableLayout: isLayoutFixed ? "fixed" : "auto" }}
            >
              <TableHeader className="[&_tr]:border-border-table! bg-background sticky top-0 z-10 h-[52px] border-b-[0.5px] [&_tr]:border-none">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="hover:bg-muted-50 bg-inherit"
                  >
                    {headerGroup.headers.map((header, index) => {
                      const column = header.column
                        .columnDef as ColumnDef<TData>;

                      return (
                        <TableHead
                          key={header.id}
                          className="relative p-4"
                          style={getColumnStyle(column, index)}
                        >
                          <span className="text-base-content/80 overflow-hidden text-ellipsis text-sm font-medium">
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                          </span>
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>

              <TableBody className="[&_tr]:border-border-table! bg-card min-h-20 w-full [&_tr]:border-b-[0.5px]">
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      className="min-h-19 h-19 hover:bg-muted-50 bg-inherit"
                    >
                      {row.getVisibleCells().map((cell, index) => {
                        const column = cell.column
                          .columnDef as ColumnDef<TData>;

                        return (
                          <TableCell
                            key={cell.id}
                            className="relative overflow-hidden text-ellipsis whitespace-nowrap p-0 pl-4"
                            style={getColumnStyle(column, index)}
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
          </div>
        </LoadingOverlay>
      </div>

      {showPagination && !ToolbarComponent && (
        <div className="flex-none border-t px-5 pb-5 pt-3">
          {paginationComponent}
        </div>
      )}
    </div>
  );
}

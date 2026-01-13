"use client";
import { monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronDownIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
  GripVertical,
  Info,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  ControlledPagination,
  type PaginationMode,
} from "@/components/controlled-pagination";
import { Spin } from "@/components/loading";
import { TextTruncate } from "@/components/text-truncate";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/ui/responsive-container";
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

import TableDraggableRow from "./table-draggable-row";
import { type TableContext } from "./types";

import type {
  ColumnDef,
  RowData,
  SortingState,
  Table as TableType,
  VisibilityState,
} from "@tanstack/react-table";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- The table component is generic and can accept any data type
  interface TableMeta<TData extends RowData> {
    updateData: (rowIndex: number, columnId: string, value: unknown) => void;
    context: TableContext;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- The table component is generic and can accept any data type
  interface ColumnMeta<TData = unknown, TValue = unknown> {
    fixed?: "left" | "right" | boolean;
    tabs?: string[];
    ellipsis?: boolean; // 是否启用文本省略，默认 false
    inlineEditing?: boolean; // 是否为行内编辑列，用于调整表头对齐
    exportHeader?: string; // 导出时使用的表头名称
    tooltip?: string;
  }
}

function RowDragHandlerCell() {
  return (
    <div className="flex items-center justify-center">
      <Button className="size-4 min-h-0 p-0" variant="ghost" size="sm">
        <GripVertical size={20} className="size-5" />
      </Button>
    </div>
  );
}

export interface ControlledDataTableProps<TData, TValue> {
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
  canDrag?: boolean;
  onRowDragEnd?: (data: TData[]) => void;
  className?: string;
  toolbarComponent?: React.ComponentType<{
    table?: TableType<TData>;
    pagination?: React.ReactNode;
  }>;
  fixedHeader?: boolean;
  columnVisibility?: VisibilityState;
  skipScrollReset?: boolean; // 控制是否在数据变化时跳过滚动重置
  showTotal?: boolean;
  paginationMode?: PaginationMode;
}

export interface TableInstaceProps<TData> {
  table: TableType<TData>;
}

function ControlledDataTable({
  ref,
  columns: originColumn,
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
  context,
  canDrag = false,
  onRowDragEnd,
  toolbarComponent: DataTableToolbar,
  fixedHeader = true,
  columnVisibility,
  skipScrollReset = true, // 控制是否在数据变化时跳过滚动重置
  showTotal = true,
  paginationMode,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The table component is generic and can accept any data type
}: ControlledDataTableProps<any, any> & {
  ref?: React.RefObject<unknown>;
}) {
  const [localData, setLocalData] = useState(data);
  const [dataIds, setDataIds] = useState<string[]>([]);
  const [scrollState, setScrollState] = useState({ left: false, right: false });
  const [columnWidths, setColumnWidths] = useState<number[]>([]);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const loadingOverlayContainerRef = useRef<HTMLDivElement>(null);
  const headerRefs = useRef<(HTMLTableCellElement | null)[]>([]);

  const columns = (
    canDrag
      ? [
          {
            id: "drag-handler",
            header: "",
            cell: RowDragHandlerCell,
            size: 36,
            meta: { fixed: "left" as const },
          } as const,
          ...originColumn,
        ]
      : originColumn
  )
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- ignore
    .map((col: any) => ({
      ...col,
      // 如果设置了 size 但没有 minSize/maxSize，则自动设置为相同值
      minSize: col.minSize ?? col.size,
      maxSize: col.maxSize ?? col.size,
    }));

  const table = useReactTable({
    data: localData,
    rowCount: total,
    columns,
    defaultColumn: {
      enableSorting: false,
      sortUndefined: "last",
      minSize: 0,
      size: undefined,
      maxSize: 480,
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualSorting: true, // 启用服务端排序
    enableMultiSort: false,
    enableSortingRemoval: true,
    sortDescFirst: false,
    state: { sorting, columnVisibility },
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

  useImperativeHandle(ref, () => ({
    table,
  }));

  // Handle scroll state for shadow effects
  const updateScrollState = useCallback((element: HTMLElement) => {
    const scrollLeft = element.scrollLeft;
    const scrollWidth = element.scrollWidth;
    const clientWidth = element.clientWidth;

    setScrollState({
      left: scrollLeft > 0,
      right: scrollLeft < scrollWidth - clientWidth - 1,
    });
  }, []);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      updateScrollState(e.currentTarget);
    },
    [updateScrollState],
  );

  useEffect(() => {
    setLocalData(data);
    setDataIds(data.map((_, index) => index.toString()));

    if (tableContainerRef.current) {
      const timeoutId = setTimeout(() => {
        if (tableContainerRef.current) {
          updateScrollState(tableContainerRef.current);
        }
      }, 0);

      // 如果设置了 skipScrollReset，则跳过滚动重置
      if (skipScrollReset) {
        return;
      }

      // 正常情况下，数据变化时重置滚动
      tableContainerRef.current.scrollTop = 0;

      return () => clearTimeout(timeoutId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ignore
  }, [data, skipScrollReset]);
  useEffect(() => {
    return monitorForElements({
      canMonitor: ({ source }) => !!source.data.rowId,
      onDrop: ({ source, location }) => {
        const target = location.current.dropTargets[0];
        if (!target) return;
        const fromId = source.data.rowId;
        const toId = target.data.rowId;
        if (fromId !== toId) {
          // 重新排序
          const oldIndex = data.findIndex((row) => row.id === fromId);
          const newIndex = data.findIndex((row) => row.id === toId);
          if (oldIndex !== -1 && newIndex !== -1) {
            const newData = [...data];
            const [moved] = newData.splice(oldIndex, 1);
            newData.splice(newIndex, 0, moved);
            onRowDragEnd?.(newData);
          }
        }
      },
    });
  }, [data, onRowDragEnd]);

  useEffect(() => {
    const container = tableContainerRef.current;
    if (!container) return;

    // 使用 ResizeObserver 监控父元素的尺寸变化
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        // 当父元素尺寸发生变化时，重新计算滚动状态
        updateScrollState(entry.target as HTMLElement);
      }
    });

    // 观察表格容器的父元素
    const parent = container.parentElement;
    if (parent) {
      resizeObserver.observe(parent);
    }

    // 也观察容器本身，以防容器尺寸直接变化
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
    };
  }, [updateScrollState]);

  // 分页变化时总是重置滚动
  useEffect(() => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollTop = 0;
    }
  }, [pageIndex]);

  // 监听表头宽度变化，用于计算固定列偏移
  const columnCount = columns.length;
  useLayoutEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const widths: number[] = [];
      entries.forEach((entry) => {
        const index = headerRefs.current.indexOf(
          entry.target as HTMLTableCellElement,
        );
        if (index >= 0) {
          // 使用 getBoundingClientRect 获取实际渲染宽度
          const actualWidth = (
            entry.target as HTMLElement
          ).getBoundingClientRect().width;
          widths[index] = actualWidth;
        }
      });

      setColumnWidths((prev) => {
        const newWidths = [...prev];
        widths.forEach((width, index) => {
          if (width > 0) {
            newWidths[index] = width;
          }
        });
        return newWidths;
      });
    });

    // 观察所有表头元素
    headerRefs.current.forEach((ref) => {
      if (ref) {
        observer.observe(ref);
      }
    });

    return () => observer.disconnect();
  }, [columnCount]);

  const RowComponent = canDrag ? TableDraggableRow : TableRow;
  const CellComponent = canDrag ? "div" : TableCell;

  // Helper function to calculate left offset for fixed columns
  const calculateLeftOffset = (
    headerIndex: number,
    headerGroups: typeof table.getHeaderGroups extends () => infer T
      ? T
      : never,
  ) => {
    let offset = 0;
    const headers = headerGroups[0]?.headers ?? [];
    for (let i = 0; i < headerIndex; i++) {
      const header = headers[i];
      const isFixed =
        header.column.columnDef.meta?.fixed === "left" ||
        header.column.columnDef.meta?.fixed === true;
      if (isFixed) {
        // 优先使用实际宽度，否则使用 size
        const width = columnWidths[i] || header.column.columnDef.size;
        if (width) {
          offset += width;
        }
      } else {
        break;
      }
    }
    return offset;
  };

  // Helper function to calculate right offset for fixed columns
  const calculateRightOffset = (
    headerIndex: number,
    headerGroups: typeof table.getHeaderGroups extends () => infer T
      ? T
      : never,
  ) => {
    let offset = 0;
    const headers = headerGroups[0]?.headers ?? [];
    for (let i = headers.length - 1; i > headerIndex; i--) {
      const header = headers[i];
      const isFixed = header.column.columnDef.meta?.fixed === "right";
      if (isFixed) {
        // 优先使用实际宽度，否则使用 size
        const width = columnWidths[i] || header.column.columnDef.size;
        if (width) {
          offset += width;
        }
      } else {
        break;
      }
    }
    return offset;
  };

  // Helper function to check if column is the last left fixed or first right fixed
  const shouldShowShadow = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Table column types are complex
    column: any,
    headerIndex: number,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Table header groups are complex
    headerGroups: any[],
  ) => {
    const fixed = column.columnDef.meta?.fixed;
    if (!fixed) return false;

    const headers = headerGroups[0]?.headers ?? [];

    if (fixed === "left" || fixed === true) {
      // Check if this is the last left fixed column
      let isLastLeftFixed = true;

      for (let i = headerIndex + 1; i < headers.length; i++) {
        const nextFixed = headers[i]?.column.columnDef.meta?.fixed;
        if (nextFixed === "left" || nextFixed === true) {
          isLastLeftFixed = false;
          break;
        }
      }
      return isLastLeftFixed && scrollState.left;
    } else if (fixed === "right") {
      // Check if this is the first right fixed column
      let isFirstRightFixed = true;
      for (let i = headerIndex - 1; i >= 0; i--) {
        const prevFixed = headers[i]?.column.columnDef.meta?.fixed;
        if (prevFixed === "right") {
          isFirstRightFixed = false;
          break;
        }
      }
      return isFirstRightFixed && scrollState.right;
    }

    return false;
  };

  // Helper function to get fixed column styles
  const getFixedColumnStyles = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Table column types are complex
    column: any,
    headerIndex: number,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Table header groups are complex
    headerGroups: any[],
  ) => {
    const fixed = column.columnDef.meta?.fixed;
    if (!fixed) return {};

    // 检查是否可以计算固定列偏移
    // 需要满足：要么有实际宽度数据，要么所有固定列都有 size 配置
    const headers = headerGroups[0]?.headers ?? [];
    let canCalculateOffset = columnWidths.length > 0; // 有实际宽度数据

    if (!canCalculateOffset) {
      // 检查所有需要的固定列是否都有 size
      if (fixed === "left" || fixed === true) {
        // 检查左侧固定列
        for (let i = 0; i <= headerIndex; i++) {
          const h = headers[i];
          const isFixed =
            h?.column.columnDef.meta?.fixed === "left" ||
            h?.column.columnDef.meta?.fixed === true;
          if (isFixed && !h?.column.columnDef.size) {
            return {}; // 有固定列没有 size，不能应用固定定位
          }
        }
        canCalculateOffset = true;
      } else if (fixed === "right") {
        // 检查右侧固定列
        for (let i = headers.length - 1; i >= headerIndex; i--) {
          const h = headers[i];
          if (
            h?.column.columnDef.meta?.fixed === "right" &&
            !h?.column.columnDef.size
          ) {
            return {}; // 有固定列没有 size，不能应用固定定位
          }
        }
        canCalculateOffset = true;
      }
    }

    if (!canCalculateOffset) {
      return {};
    }

    const styles: React.CSSProperties = {
      position: "sticky",
      zIndex: 1,
      backgroundColor: "inherit",
    };

    if (fixed === "left" || fixed === true) {
      styles.left = `${calculateLeftOffset(headerIndex, headerGroups as Parameters<typeof calculateLeftOffset>[1])}px`;
    } else if (fixed === "right") {
      styles.right = `${calculateRightOffset(headerIndex, headerGroups as Parameters<typeof calculateRightOffset>[1])}px`;
    }

    return styles;
  };

  const paginationComponent = (
    <ControlledPagination
      current={pageIndex}
      onPageChange={onPageChange}
      pageSize={pageSize}
      showSizeChanger
      showTotal={showTotal}
      total={total}
      mode={paginationMode}
    />
  );

  return (
    <div className={cn("flex h-full flex-col", className)}>
      {DataTableToolbar ? (
        <ResponsiveContainer>
          <DataTableToolbar table={table} pagination={paginationComponent} />
        </ResponsiveContainer>
      ) : null}
      <div
        className="flex min-h-0 flex-1 flex-col overflow-y-auto"
        ref={loadingOverlayContainerRef}
      >
        <Spin className="h-full" spinning={loading}>
          <div
            className="relative h-full w-full overflow-auto"
            ref={tableContainerRef}
            onScroll={handleScroll}
          >
            <Table
              className="rounded-box min-w-full"
              style={{ tableLayout: "auto" }}
            >
              <TableHeader
                className={cn(
                  "[&_tr]:border-border-table! bg-background sticky top-0 z-10 h-[52px] border-b-[0.5px] [&_tr]:border-none",
                  {
                    "bg-background sticky top-0 z-10": fixedHeader,
                  },
                )}
              >
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="hover:bg-muted-50 bg-inherit"
                  >
                    {headerGroup.headers.map((header, headerIndex) => {
                      const { size, minSize, maxSize } =
                        header.column.columnDef;
                      // 计算表头列宽样式
                      const headerStyles: React.CSSProperties = {
                        width: size ? `${size}px` : "fit-content",
                        ...(minSize && { minWidth: `${minSize}px` }),
                        ...(maxSize && { maxWidth: `${maxSize}px` }),
                      };
                      const fixedStyles = getFixedColumnStyles(
                        header.column,
                        headerIndex,
                        table.getHeaderGroups(),
                      );
                      const isFixed = header.column.columnDef.meta?.fixed;
                      const showShadow = shouldShowShadow(
                        header.column,
                        headerIndex,
                        table.getHeaderGroups(),
                      );

                      // 检查当前列是否包含行内编辑组件
                      const hasInlineEditing =
                        header.column.columnDef.meta?.inlineEditing || false;
                      const headerTooltip =
                        header.column.columnDef.meta?.tooltip;
                      return (
                        <TableHead
                          ref={(el) => {
                            headerRefs.current[headerIndex] = el;
                          }}
                          key={header.id}
                          className={cn("relative", {
                            "p-4": !hasInlineEditing,
                            "pl-7": hasInlineEditing,
                            "[&::after]:pointer-events-none [&::after]:absolute [&::after]:-right-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
                              isFixed === "left" || isFixed === true,
                            "[&::after]:pointer-events-none [&::after]:absolute [&::after]:-left-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_-8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
                              isFixed === "right",
                            "[&::after]:opacity-100": isFixed && showShadow,
                          })}
                          style={{
                            ...headerStyles,
                            ...fixedStyles,
                          }}
                        >
                          <span
                            className="text-base-content/80 cursor-pointer text-sm font-medium"
                            onClick={
                              header.column.columnDef.enableSorting
                                ? header.column.getToggleSortingHandler()
                                : () => null
                            }
                          >
                            <span className="inline-flex items-center gap-1">
                              {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                  )}
                              {headerTooltip ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span
                                      className="text-muted-foreground inline-flex items-center"
                                      onClick={(event) =>
                                        event.stopPropagation()
                                      }
                                      onMouseDown={(event) =>
                                        event.stopPropagation()
                                      }
                                    >
                                      <Info size={14} />
                                    </span>
                                  </TooltipTrigger>
                                  <TooltipContent
                                    className="text-xs"
                                    side="top"
                                  >
                                    {headerTooltip}
                                  </TooltipContent>
                                </Tooltip>
                              ) : null}
                            </span>
                            {header.column.getCanSort() &&
                              header.column.columnDef.enableSorting === true &&
                              (() => {
                                switch (header.column.getIsSorted()) {
                                  case "asc":
                                    return (
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <ChevronUpIcon className="inline-block w-7 pl-2" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          点击降序
                                        </TooltipContent>
                                      </Tooltip>
                                    );
                                  case "desc":
                                    return (
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <ChevronDownIcon className="inline-block w-7 pl-2" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          点击升序
                                        </TooltipContent>
                                      </Tooltip>
                                    );
                                  default:
                                    return (
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <ChevronsUpDownIcon className="inline-block w-7 pl-2" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          点击排序
                                        </TooltipContent>
                                      </Tooltip>
                                    );
                                }
                              })()}
                          </span>
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className="[&_tr]:border-border-table! bg-card min-h-20 w-full [&_tr]:border-b-[0.5px]">
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row, index) => (
                    <RowComponent
                      key={row.id}
                      id={index.toString()}
                      className="min-h-19 h-19 hover:bg-muted-50 bg-inherit"
                      row={row}
                      table={table}
                      {...(canDrag
                        ? {
                            onMove: (fromId: string, toId: string) => {
                              // 找到原始和目标索引
                              const oldIndex = dataIds.indexOf(fromId);
                              const newIndex = dataIds.indexOf(toId);
                              if (
                                oldIndex !== -1 &&
                                newIndex !== -1 &&
                                oldIndex !== newIndex
                              ) {
                                const newData = [...localData];
                                const [moved] = newData.splice(oldIndex, 1);
                                newData.splice(newIndex, 0, moved);
                                setLocalData(newData);
                                onRowDragEnd?.(newData); // 通知父组件
                              }
                            },
                            scrollState,
                          }
                        : {})}
                    >
                      {row.getVisibleCells().map((cell, cellIndex) => {
                        const { size, minSize, maxSize } =
                          cell.column.columnDef;

                        const fixedStyles = getFixedColumnStyles(
                          cell.column,
                          cellIndex,
                          table.getHeaderGroups(),
                        );
                        const isFixed = cell.column.columnDef.meta?.fixed;
                        const showShadow = shouldShowShadow(
                          cell.column,
                          cellIndex,
                          table.getHeaderGroups(),
                        );

                        // 计算样式
                        const cellStyles: React.CSSProperties = {
                          width: size ? `${size}px` : "fit-content",
                          ...(minSize && { minWidth: `${minSize}px` }),
                          ...(maxSize && { maxWidth: `${maxSize}px` }),
                        };

                        // 判断是否为最后一列
                        const isLastCell =
                          cellIndex === row.getVisibleCells().length - 1;

                        const cellValue =
                          typeof cell.column.columnDef.cell === "function"
                            ? cell.column.columnDef.cell(cell.getContext())
                            : cell.getValue();
                        const cellText =
                          typeof cellValue === "string" ||
                          typeof cellValue === "number"
                            ? String(cellValue)
                            : "";
                        const ellipsis =
                          cell.column.columnDef.meta?.ellipsis ??
                          Boolean(cellText);

                        return (
                          <CellComponent
                            className={
                              canDrag
                                ? "relative size-full"
                                : cn("relative p-0", {
                                    "pr-4":
                                      isLastCell ||
                                      isFixed === "left" ||
                                      isFixed === true,
                                    "[&::after]:pointer-events-none [&::after]:absolute [&::after]:-right-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
                                      isFixed === "left" || isFixed === true,
                                    "[&::after]:pointer-events-none [&::after]:absolute [&::after]:-left-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_-8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
                                      isFixed === "right",
                                    "[&::after]:opacity-100":
                                      isFixed && showShadow,
                                  })
                            }
                            key={cell.id}
                            style={{
                              ...cellStyles,
                              ...(canDrag ? {} : fixedStyles),
                            }}
                          >
                            {ellipsis && cellText ? (
                              <TextTruncate
                                text={cellText}
                                lines={1}
                                className="pl-4"
                              />
                            ) : (
                              <div
                                className={cn(
                                  "whitespace-nowrap pl-4",
                                  ellipsis && "overflow-hidden text-ellipsis",
                                )}
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext(),
                                )}
                              </div>
                            )}
                          </CellComponent>
                        );
                      })}
                    </RowComponent>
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
        </Spin>
      </div>
      {showPagination ? (
        <div className="flex-none border-t px-5 pb-5 pt-3">
          {paginationComponent}
        </div>
      ) : null}
    </div>
  );
}

ControlledDataTable.displayName = "ControlledDataTable";

export default ControlledDataTable;

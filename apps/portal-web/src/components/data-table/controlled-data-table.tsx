"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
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
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import { ControlledPagination } from "@/components/controlled-pagination";
import { LoadingOverlay } from "@/components/loading";
import { Button } from "@/components/ui/button";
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
  skipNextScrollResetRef?: React.RefObject<boolean>; // 控制是否跳过下一次滚动重置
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
  skipNextScrollResetRef,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The table component is generic and can accept any data type
}: ControlledDataTableProps<any, any> & {
  ref?: React.RefObject<unknown>;
}) {
  const [localData, setLocalData] = useState(data);
  const [dataIds, setDataIds] = useState<string[]>([]);
  const [scrollState, setScrollState] = useState({ left: false, right: false });
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const loadingOverlayContainerRef = useRef<HTMLDivElement>(null);

  const columns = canDrag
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
    : originColumn;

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

  useImperativeHandle(ref, () => ({ table }));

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
      updateScrollState(tableContainerRef.current);
      // 检查是否需要跳过这次滚动重置
      if (skipNextScrollResetRef?.current) {
        skipNextScrollResetRef.current = false;
        return;
      }

      // 正常情况下，数据变化时重置滚动
      tableContainerRef.current.scrollTop = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ignore
  }, [data]);

  // 分页变化时总是重置滚动
  useEffect(() => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollTop = 0;
    }
  }, [pageIndex]);

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- active 有可能是 undefined
    if (active && over && active.id !== over.id) {
      const oldIndex = dataIds.indexOf(active.id as string);
      const newIndex = dataIds.indexOf(over.id as string);
      const newData = arrayMove(localData, oldIndex, newIndex);
      onRowDragEnd?.(newData);
      setLocalData(newData);
    }
  }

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
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 确保 size 存在
        offset += header.column.columnDef.size! || 150;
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
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 确保 size 存在
        offset += header.column.columnDef.size! || 150;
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- Table column types are complex
    const fixed = column.columnDef.meta?.fixed;
    if (!fixed) return false;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- Table header groups are complex
    const headers = headerGroups[0]?.headers ?? [];

    if (fixed === "left" || fixed === true) {
      // Check if this is the last left fixed column
      let isLastLeftFixed = true;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- headers array length access is safe
      for (let i = headerIndex + 1; i < headers.length; i++) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- Table column types are complex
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
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- Table column types are complex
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- Table column types are complex
    const fixed = column.columnDef.meta?.fixed;
    if (!fixed) return {};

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
      showTotal={false}
      total={total}
    />
  );

  return (
    <div className={cn("flex h-full flex-col", className)}>
      {DataTableToolbar ? (
        <DataTableToolbar table={table} pagination={paginationComponent} />
      ) : null}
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
          <DndContext
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
            sensors={sensors}
          >
            <div
              className="relative h-full w-full overflow-auto"
              ref={tableContainerRef}
              onScroll={handleScroll}
            >
              <Table className="rounded-box min-w-full">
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

                        return (
                          <TableHead
                            key={header.id}
                            className={cn("relative p-4", {
                              "[&::after]:pointer-events-none [&::after]:absolute [&::after]:-right-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
                                isFixed === "left" || isFixed === true,
                              "[&::after]:pointer-events-none [&::after]:absolute [&::after]:-left-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_-8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
                                isFixed === "right",
                              "[&::after]:opacity-100": isFixed && showShadow,
                            })}
                            style={fixedStyles}
                          >
                            <span
                              className="text-base-content/80 cursor-pointer text-sm font-medium"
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
                                header.column.columnDef.enableSorting ===
                                  true &&
                                (() => {
                                  // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check -- getCanSort 做保障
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
                  <SortableContext
                    items={dataIds}
                    strategy={verticalListSortingStrategy}
                  >
                    {table.getRowModel().rows.length ? (
                      table.getRowModel().rows.map((row, index) => (
                        <RowComponent
                          key={row.id}
                          id={index.toString()}
                          className="min-h-19 h-19 hover:bg-muted-50 bg-inherit"
                          row={row}
                          table={table}
                        >
                          {row.getVisibleCells().map((cell, cellIndex) => {
                            const cellWidth = cell.column.columnDef.size
                              ? `${cell.column.columnDef.size}px`
                              : undefined;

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

                            return (
                              <CellComponent
                                className={cn(
                                  "relative whitespace-nowrap p-0 pl-4",
                                  {
                                    "[&::after]:pointer-events-none [&::after]:absolute [&::after]:-right-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
                                      isFixed === "left" || isFixed === true,
                                    "[&::after]:pointer-events-none [&::after]:absolute [&::after]:-left-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_-8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
                                      isFixed === "right",
                                    "[&::after]:opacity-100":
                                      isFixed && showShadow,
                                  },
                                )}
                                key={cell.id}
                                style={{
                                  width: cellWidth,
                                  maxWidth: cellWidth,
                                  minWidth: cellWidth,
                                  ...fixedStyles,
                                }}
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext(),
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
                  </SortableContext>
                </TableBody>
              </Table>
            </div>
          </DndContext>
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

ControlledDataTable.displayName = "ControlledDataTable";

export default ControlledDataTable;

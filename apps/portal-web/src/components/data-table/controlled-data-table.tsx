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
import { useEffect, useImperativeHandle, useState } from "react";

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
} from "@tanstack/react-table";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- The table component is generic and can accept any data type
  interface TableMeta<TData extends RowData> {
    updateData: (rowIndex: number, columnId: string, value: unknown) => void;
    context: TableContext;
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The table component is generic and can accept any data type
}: ControlledDataTableProps<any, any> & {
  ref?: React.RefObject<unknown>;
}) {
  const [localData, setLocalData] = useState(data);
  const [dataIds, setDataIds] = useState<string[]>([]);

  const columns = canDrag
    ? [
        {
          id: "drag-handler",
          header: "",
          cell: RowDragHandlerCell,
          size: 36,
        },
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
    setDataIds(data.map((_, index) => index.toString()));
  }, [data]);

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
      <div className="flex min-h-0 flex-1 flex-col overflow-x-auto">
        <LoadingOverlay
          className="min-h-0 flex-1 overflow-y-auto"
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
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} className="p-4">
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
              <TableBody className="[&_tr]:border-border-table! min-h-20 w-full [&_tr]:border-b-[0.5px]">
                <SortableContext
                  items={dataIds}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.length ? (
                    table.getRowModel().rows.map((row, index) => (
                      <RowComponent
                        key={row.id}
                        id={index.toString()}
                        className="min-h-19 h-19"
                      >
                        {row.getVisibleCells().map((cell) => {
                          const cellWidth = cell.column.columnDef.size
                            ? `${cell.column.columnDef.size}px`
                            : undefined;

                          return (
                            <CellComponent
                              className="whitespace-nowrap p-0 pl-4"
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

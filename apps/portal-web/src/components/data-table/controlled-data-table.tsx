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
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  type ForwardedRef,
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
    <div className="flex items-center">
      <Button className="size-8 min-h-0 p-0" color="ghost" size="sm">
        <GripVertical size={16} />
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
}

export interface TableInstaceProps<TData> {
  table: TableType<TData>;
}

const ControlledDataTable = forwardRef(
  (
    {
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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The table component is generic and can accept any data type
    }: ControlledDataTableProps<any, any>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The table component is generic and can accept any data type
    ref: ForwardedRef<TableInstaceProps<any>>,
  ) => {
    const [localData, setLocalData] = useState(data);
    const [dataIds, setDataIds] = useState<string[]>([]);

    const columns = canDrag
      ? [
          {
            id: "drag-handler",
            header: "排序",
            cell: RowDragHandlerCell,
            size: 32,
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

    return (
      <div className={cn("", className)}>
        <LoadingOverlay
          className="w-full flex-1 overflow-auto"
          isLoading={loading}
          overlayClassName="!bg-white/50"
          overlayText="加载中..."
        >
          <DndContext
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
            sensors={sensors}
          >
            <Table className="rounded-box">
              <TableHeader className="bg-black/5">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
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
              <TableBody>
                <SortableContext
                  items={dataIds}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.length ? (
                    table.getRowModel().rows.map((row, index) => (
                      <RowComponent key={row.id} id={index.toString()}>
                        {row.getVisibleCells().map((cell) => {
                          const cellWidth = cell.column.columnDef.size
                            ? `${cell.column.columnDef.size}px`
                            : undefined;

                          return (
                            <TableCell
                              className="whitespace-nowrap"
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
        {showPagination ? (
          <ControlledPagination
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

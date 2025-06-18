"use client";

import {
  closestCenter,
  DndContext,
  DragEndEvent,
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
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  type ForwardedRef,
} from "react";

import { cn } from "../../helpers";
import { Button } from "../button";
import {
  ChevronDownIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
  GripVertical,
} from "../icons";
import { LoadingOverlay } from "../loading";
import { Pagination } from "../pagination";
import {
  Table,
  TableBody,
  TableHead,
  TableRow,
  type TableProps,
} from "../table";
import TableDraggableRow from "../table/table-draggable-row";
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

function RowDragHandlerCell() {
  return (
    <div className="ui-flex ui-items-center">
      <Button className="ui-size-8 ui-min-h-0 ui-p-0" color="ghost" size="sm">
        <GripVertical size={16} />
      </Button>
    </div>
  );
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
  canDrag?: boolean;
  onRowDragEnd?: (data: TData[]) => void;
  fixedHeader?: boolean;
};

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
      tableScroll = true,
      context,
      canDrag = false,
      onRowDragEnd,
      fixedHeader = true,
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
            cell: () => <RowDragHandlerCell />,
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
      <div
        className={cn("ui-flex ui-flex-col ui-h-full", className)}
        data-cy="data-table"
      >
        {/* Outer horizontal scroll container - scrollbar will appear at viewport bottom */}
        <div
          className={cn("ui-flex-1 ui-min-h-0 ui-flex ui-flex-col", {
            "ui-overflow-x-scroll": tableScroll, // Force horizontal scrollbar to always show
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
              <DndContext
                collisionDetection={closestCenter}
                modifiers={[restrictToVerticalAxis]}
                onDragEnd={handleDragEnd}
                sensors={sensors}
              >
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
                    <SortableContext
                      items={dataIds}
                      strategy={verticalListSortingStrategy}
                    >
                      {table.getRowModel().rows.map((row, index) => (
                        <RowComponent
                          className="ui-cursor-pointer hover:ui-bg-base-200/40"
                          key={row.id}
                          id={index.toString()}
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
                        </RowComponent>
                      ))}
                    </SortableContext>
                  </TableBody>
                </Table>
              </DndContext>
            </div>
            {table.getRowCount() === 0 && (
              <div className="ui-h-20 ui-flex ui-justify-center ui-items-center">
                暂无数据
              </div>
            )}
          </LoadingOverlay>
        </div>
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

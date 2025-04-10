"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import type { DragEndEvent } from "@dnd-kit/core";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  type Row,
  useReactTable,
} from "@tanstack/react-table";
import {
  type ArrayPath,
  type FieldArrayWithId,
  type FieldValues,
  type UseFieldArrayReturn,
} from "react-hook-form";

import { cn } from "../../helpers";
import { Button } from "../button";
import { GripVertical, Trash2, X } from "../icons";
import { LoadingOverlay } from "../loading";
import { Modal, ModalActions, ModalBody, ModalHeader } from "../modal";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "../table";
import TableDraggableRow from "../table/table-draggable-row";

export interface EditableTableProps<TData extends FieldValues> {
  // 列定义，直接使用@tanstack/react-table的ColumnDef
  columns: ColumnDef<FieldArrayWithId<TData, ArrayPath<TData>>>[];
  // 加载状态
  loading?: boolean;
  // 类名
  className?: string;
  // 是否可以删除
  canDelete?: boolean;
  // useFieldArray 返回值
  fieldArray: UseFieldArrayReturn<TData>;
  // 行是否可以拖拽
  canDrag?: boolean;
}

function RowDragHandlerCell() {
  return (
    <div className="ui-flex ui-items-center">
      <Button
        className="ui-h-8 ui-w-8 ui-min-h-0 ui-p-0"
        color="ghost"
        size="sm"
      >
        <GripVertical size={16} />
      </Button>
    </div>
  );
}

function renderHandlerCell() {
  return <RowDragHandlerCell />;
}

// 定义操作列的单元格渲染函数
function renderOperationCell<TData extends FieldValues>(
  props: {
    row: Row<FieldArrayWithId<TData, ArrayPath<TData>>>;
  },
  onDelete: (index: number) => void,
) {
  return (
    <div className="ui-flex ui-items-center">
      <Button
        className="ui-h-8 ui-w-8 ui-min-h-0 ui-p-0"
        color="ghost"
        onClick={() => {
          onDelete(props.row.index);
        }}
        size="sm"
      >
        <Trash2 className="ui-text-error" data-testid="trash2-icon" size={16} />
      </Button>
    </div>
  );
}

export function EditableTable<TData extends FieldValues>({
  columns,
  loading = false,
  className,
  canDelete = false,
  fieldArray,
  canDrag = false,
}: EditableTableProps<TData>) {
  const { fields, remove, move } = fieldArray;
  const deleteConfirmationRef = useRef<HTMLDialogElement>(null);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const handleDelete = () => {
    if (itemToDelete !== null) {
      remove(itemToDelete);
      deleteConfirmationRef.current?.close();
      setItemToDelete(null);
    }
  };

  const handleDeleteClick = useCallback((index: number) => {
    setItemToDelete(index);
    deleteConfirmationRef.current?.showModal();
  }, []);

  // 如果需要添加操作列，则添加
  const tableColumns = useMemo(() => {
    // 检查是否已经有操作列和拖拽手柄
    const hasOperationColumn = columns.some((col) => col.id === "operation");
    const hasDragHandleColumn = columns.some((col) => col.id === "drag-handle");
    if (canDelete && !hasOperationColumn) {
      // 添加操作列
      columns.push({
        id: "operation",
        header: "操作",
        cell: (props) => renderOperationCell(props, handleDeleteClick),
        size: 60,
      });
    }
    // 添加拖拽按钮
    if (canDrag && !hasDragHandleColumn) {
      columns.unshift({
        id: "drag-handle",
        header: "排序",
        cell: () => renderHandlerCell(),
        size: 16, // 固定排序列的宽度
      });
    }

    return columns as ColumnDef<FieldArrayWithId<TData, ArrayPath<TData>>>[];
  }, [canDelete, canDrag, columns, handleDeleteClick]);

  const table = useReactTable({
    data: fields,
    columns: tableColumns,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    defaultColumn: {
      size: undefined, // 设置默认列宽为自动 而不是自带的150px
    },
  });

  const dataIds = useMemo(() => {
    return fields.map((row) => row.id);
  }, [fields]);

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );
  const RowComponent = canDrag ? TableDraggableRow : TableRow;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- active 有可能是 undefined
    if (active && over && active.id !== over.id) {
      const oldIndex = dataIds.indexOf(active.id as string);
      const newIndex = dataIds.indexOf(over.id as string);
      move(oldIndex, newIndex);
    }
  }

  return (
    <DndContext
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <div className={cn("", className)}>
        {/* 表格主体 */}
        <LoadingOverlay
          className="ui-w-full"
          isLoading={loading}
          overlayClassName="!ui-bg-white/50"
          overlayText="加载中..."
        >
          <div className="ui-overflow-x-auto ui-w-full">
            <Table
              className="ui-rounded-box ui-w-full ui-min-w-[1000px]"
              data-testid="editable-table"
            >
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableHead className="ui-bg-black/5" key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <div
                        key={header.id}
                        style={{
                          width: header.column.columnDef.size
                            ? `${header.column.columnDef.size}px`
                            : undefined,
                        }}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </div>
                    ))}
                  </TableHead>
                ))}
              </TableHeader>
              <TableBody data-cy="table-body">
                <SortableContext
                  items={dataIds}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.map((row) => (
                    <RowComponent id={row.id} key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <div
                          className="ui-form-control"
                          key={cell.id}
                          style={{
                            width: cell.column.columnDef.size
                              ? `${cell.column.columnDef.size}px`
                              : undefined,
                          }}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </div>
                      ))}
                    </RowComponent>
                  ))}
                </SortableContext>
              </TableBody>
            </Table>
          </div>
          {table.getRowModel().rows.length === 0 && (
            <div className="ui-h-20 ui-flex ui-justify-center ui-items-center">
              暂无数据
            </div>
          )}
        </LoadingOverlay>
      </div>

      <Modal backdrop ref={deleteConfirmationRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            shape="circle"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">确认删除</ModalHeader>
        <ModalBody>确定删除吗？</ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button
              color="error"
              onClick={() => {
                setItemToDelete(null);
              }}
              size="sm"
            >
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button color="primary" onClick={handleDelete} size="sm">
              删除
            </Button>
          </form>
        </ModalActions>
      </Modal>
    </DndContext>
  );
}

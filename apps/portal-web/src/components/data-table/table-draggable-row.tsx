"use client";

// eslint-disable-next-line import/order -- ignore next line
import {
  attachClosestEdge,
  Edge,
  extractClosestEdge,
} from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import {
  draggable,
  dropTargetForElements,
  ElementDropTargetEventBasePayload,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { setCustomNativeDragPreview } from "@atlaskit/pragmatic-drag-and-drop/element/set-custom-native-drag-preview";
import { GripVertical } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import invariant from "tiny-invariant";

import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import { DropIndicator } from "./drop-indicator";

interface TableDraggableRow {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型不固定
  children?: any[];
  id?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 泛型类型复杂
  row?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 泛型类型复杂
  table?: any;
  className?: string;
  onMove?: (fromId: string, toId: string) => void;
  scrollState?: { left: boolean; right: boolean };
}

function TableDraggableRow({
  id,
  children,
  row,
  table,
  className,
  onMove,
  scrollState = { left: false, right: false },
  ...rest
}: TableDraggableRow) {
  const ref = useRef<HTMLTableRowElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOverEdge, setDragOverEdge] = useState<Edge | null>(null);
  // iconRef 用于拖拽icon
  const iconRef = useRef<HTMLDivElement>(null);
  //行高
  const [rowHeight, setRowHeight] = useState<number>(40); // 默认高度
  // 动态获取tr高度
  useEffect(() => {
    if (ref.current) {
      setRowHeight(ref.current.offsetHeight);
    }
  }, [row, children]);
  // 只在icon上绑定draggable
  useEffect(() => {
    const icon = iconRef.current;
    if (!icon) return;
    const cleanup = draggable({
      element: icon,
      getInitialData: () => ({ rowId: id, rowData: row?.original }),
      onGenerateDragPreview({ nativeSetDragImage }) {
        setCustomNativeDragPreview({
          nativeSetDragImage,
          getOffset: () => ({ x: 20, y: 20 }),
          render({ container }) {
            container.innerHTML = `
            <div style="height: ${rowHeight}px; line-height: ${rowHeight}px; display: flex; align-items: center;" class="bg-primary-foreground text-[14px] px-4 py-2 border border-primary-foreground rounded shadow-md min-w-[180px] whitespace-nowrap overflow-hidden text-ellipsis">
              <span class="mr-[30px]">${row?.original?.name || ""}</span>
              <img src="${row?.original?.icon || ""}" alt="app-image" class="w-8 h-8 object-cover mr-[30px]" />
              <span class="mr-[30px]">${row?.original?.appId || ""}</span>
              <span class="mr-[30px]">${row?.original?.notes || ""}</span>
              <span class="mr-[30px]">${row?.original?.runParams || ""}</span>
              <span class="mr-[30px]">${row?.original?.appPermId || ""}</span>
              <span>${row?.original?.showInList ? "是" : "否"}</span>
            </div>
          `;
            return () => {
              container.innerHTML = "";
            };
          },
        });
      },
      onDragStart: () => {
        setIsDragging(true);
      },
      onDrop: () => {
        setIsDragging(false);
      },
    });
    return () => {
      cleanup();
    };
  }, [id, row, rowHeight]);

  // tr 只做 drop target
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    function onChange({ source, self }: ElementDropTargetEventBasePayload) {
      const closestEdge = extractClosestEdge(self.data);
      const index = Number(id);
      const sourceIndex = Number(source.data.rowId);

      invariant(typeof sourceIndex === "number");

      const isItemBeforeSource = index < sourceIndex;
      const isItemAfterSource = index > sourceIndex;

      const isDropIndicatorHidden =
        (isItemBeforeSource && closestEdge === "bottom") ||
        (isItemAfterSource && closestEdge === "top");

      if (isDropIndicatorHidden) {
        setDragOverEdge(null);
        return;
      }

      setDragOverEdge(closestEdge);
    }

    const cleanup = dropTargetForElements({
      element,
      canDrop: ({ source }) => source.data.rowId !== id,
      getData: ({ input }) =>
        attachClosestEdge(
          { rowId: id },
          { element, input, allowedEdges: ["top", "bottom"] },
        ),
      onDragEnter: onChange,
      onDrag: onChange,
      onDragLeave: () => setDragOverEdge(null),
      onDrop: ({ source }) => {
        setDragOverEdge(null);
        if (onMove) onMove(source.data.rowId as string, id as string);
      },
    });
    return () => cleanup();
  }, [id, onMove]);

  // Helper function to calculate left offset for fixed columns
  const calculateLeftOffset = (cellIndex: number) => {
    if (!table || !row) return 0;
    let offset = 0;

    const headers = table.getHeaderGroups()[0]?.headers ?? [];
    for (let i = 0; i < cellIndex; i++) {
      const header = headers[i];
      const isFixed =
        header.column.columnDef.meta?.fixed === "left" ||
        header.column.columnDef.meta?.fixed === true;
      if (isFixed) {
        offset += (header.column.columnDef.size as number) ?? 150;
      } else {
        break;
      }
    }
    return offset;
  };

  // Helper function to calculate right offset for fixed columns
  const calculateRightOffset = (cellIndex: number) => {
    if (!table || !row) return 0;
    let offset = 0;

    const headers = table.getHeaderGroups()[0]?.headers ?? [];
    for (let i = headers.length - 1; i > cellIndex; i--) {
      const header = headers[i];
      const isFixed = header.column.columnDef.meta?.fixed === "right";
      if (isFixed) {
        offset += (header.column.columnDef.size as number) ?? 150;
      } else {
        break;
      }
    }
    return offset;
  };

  // Helper function to check if column should show shadow
  const shouldShowShadow = (cellIndex: number) => {
    if (!table || !row) return false;

    const headers = table.getHeaderGroups()[0]?.headers ?? [];
    const column = headers[cellIndex]?.column;
    const fixed = column?.columnDef.meta?.fixed;

    if (!fixed) return false;

    if (fixed === "left" || fixed === true) {
      // Check if this is the last left fixed column
      let isLastLeftFixed = true;
      for (let i = cellIndex + 1; i < headers.length; i++) {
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
      for (let i = cellIndex - 1; i >= 0; i--) {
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
  const getFixedColumnStyles = (cellIndex: number) => {
    if (!table || !row) return {};

    const headers = table.getHeaderGroups()[0]?.headers ?? [];
    const column = headers[cellIndex]?.column;
    const fixed = column?.columnDef.meta?.fixed;

    if (!fixed) return {};

    const styles: React.CSSProperties = {
      position: "sticky",
      zIndex: 1,
      backgroundColor: "inherit",
    };

    if (fixed === "left" || fixed === true) {
      styles.left = `${calculateLeftOffset(cellIndex)}px`;
    } else if (fixed === "right") {
      styles.right = `${calculateRightOffset(cellIndex)}px`;
    }

    return styles;
  };

  return (
    <TableRow
      ref={ref}
      className={`relative ${isDragging ? "opacity-50" : "opacity-100"} ${className}`}
      {...rest}
    >
      {children?.map((child, i) => {
        if (!table || !row) {
          return (
            <TableCell key={i} className="p-0">
              {child}
            </TableCell>
          );
        }

        const headers = table.getHeaderGroups()[0]?.headers ?? [];
        const column = headers[i]?.column;
        const cellWidth = column?.columnDef.size
          ? `${column.columnDef.size}px`
          : undefined;

        const fixedStyles = getFixedColumnStyles(i);
        const isFixed = column?.columnDef.meta?.fixed;
        const showShadow = shouldShowShadow(i);

        const cellStyle = {
          width: cellWidth,
          maxWidth: cellWidth,
          minWidth: cellWidth,
          ...fixedStyles,
        };

        const isDragHandlerColumn = column?.id === "drag-handler";

        const cellClassName = cn("relative whitespace-nowrap p-0", {
          "pl-4": !isDragHandlerColumn,
          "pr-4 [&::after]:pointer-events-none [&::after]:absolute [&::after]:-right-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
            (isFixed === "left" || isFixed === true) && !isDragHandlerColumn,
          "[&::after]:pointer-events-none [&::after]:absolute [&::after]:-left-[8px] [&::after]:bottom-0 [&::after]:top-0 [&::after]:w-[8px] [&::after]:opacity-0 [&::after]:shadow-[inset_-8px_0_6px_-4px_rgba(0,0,0,0.06)] [&::after]:transition-opacity [&::after]:duration-200 [&::after]:content-['']":
            isFixed === "right",
          "[&::after]:opacity-100": isFixed && showShadow,
        });
        // 只在拖拽icon列渲染icon并绑定ref
        if (isDragHandlerColumn) {
          return (
            <TableCell
              key={`row-${i + 1}`}
              className={cellClassName}
              style={cellStyle}
            >
              <div
                ref={iconRef}
                style={{
                  cursor: "grab",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                }}
              >
                <GripVertical size={20} />
              </div>
            </TableCell>
          );
        }

        return (
          <TableCell
            key={`row-${i + 1}`}
            className={cellClassName}
            style={cellStyle}
          >
            {child}
          </TableCell>
        );
      })}
      {/* 拖拽插入线 */}
      {dragOverEdge && <DropIndicator edge={dragOverEdge} gap="0px" />}
    </TableRow>
  );
}

export default TableDraggableRow;

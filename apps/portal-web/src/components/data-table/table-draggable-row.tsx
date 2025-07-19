"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { TableCell, TableRow } from "@/components/ui/table";

import type { CSSProperties } from "react";

interface TableDraggableRow {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型不固定
  children?: any[];
  id?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 泛型类型复杂
  row?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 泛型类型复杂
  table?: any;
  className?: string;
}
function TableDraggableRow({
  id,
  children,
  row,
  table,
  className,
}: TableDraggableRow) {
  const {
    transform,
    transition,
    setNodeRef,
    isDragging,
    listeners,
    attributes,
  } = useSortable({
    id: id || "",
  });

  // Helper function to calculate left offset for fixed columns
  const calculateLeftOffset = (cellIndex: number) => {
    if (!table || !row) return 0;
    let offset = 0;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access -- Table types are complex
    const headers = table.getHeaderGroups()[0]?.headers ?? [];
    for (let i = 0; i < cellIndex; i++) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- Table types are complex
      const header = headers[i];
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- Table types are complex
      const isFixed =
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- Table types are complex
        header.column.columnDef.meta?.fixed === "left" ||
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- Table types are complex
        header.column.columnDef.meta?.fixed === true;
      if (isFixed) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- Table types are complex
        offset += (header.column.columnDef.size as number) || 150;
      } else {
        break;
      }
    }
    return offset;
  };

  // Helper function to get fixed column styles
  const getFixedColumnStyles = (cellIndex: number) => {
    if (!table || !row) return {};
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access -- Table types are complex
    const headers = table.getHeaderGroups()[0]?.headers ?? [];
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- Table types are complex
    const column = headers[cellIndex]?.column;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- Table types are complex
    const fixed = column?.columnDef.meta?.fixed;
    if (!fixed) return {};

    const styles: React.CSSProperties = {
      position: "sticky",
      zIndex: 1,
      backgroundColor: "inherit",
    };

    if (fixed === "left" || fixed === true) {
      styles.left = `${calculateLeftOffset(cellIndex)}px`;
    }

    return styles;
  };

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform), //let dnd-kit do its thing
    transition,
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 1 : 0,
    position: isDragging ? "relative" : "static",
  };

  return (
    <TableRow
      ref={(node) => {
        setNodeRef(node);
      }}
      style={style}
      className={className}
    >
      {children?.map((child, i) => {
        const fixedStyles = getFixedColumnStyles(i);

        return i === 0 ? (
          <TableCell
            key={`row-${i + 1}`}
            {...listeners}
            {...attributes}
            aria-describedby="DndDescribedBy-0"
            className="p-0"
            style={fixedStyles}
          >
            {child}
          </TableCell>
        ) : (
          <TableCell key={`row-${i + 1}`} className="p-0" style={fixedStyles}>
            {child}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

TableDraggableRow.displayName = "TableDraggableRow";

export default TableDraggableRow;

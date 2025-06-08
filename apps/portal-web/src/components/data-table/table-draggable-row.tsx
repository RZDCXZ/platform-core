"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { TableCell, TableRow } from "@/components/ui/table";

import type { CSSProperties } from "react";

interface TableDraggableRow {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型不固定
  children?: any[];
  id?: string;
}
function TableDraggableRow({ id, children }: TableDraggableRow) {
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
    >
      {children?.map((child, i) =>
        i === 0 ? (
          <TableCell
            key={`row-${i + 1}`}
            {...listeners}
            {...attributes}
            aria-describedby="DndDescribedBy-0"
            className="p-0"
          >
            {child}
          </TableCell>
        ) : (
          <TableCell key={`row-${i + 1}`} className="p-0">
            {child}
          </TableCell>
        ),
      )}
    </TableRow>
  );
}

TableDraggableRow.displayName = "TableDraggableRow";

export default TableDraggableRow;

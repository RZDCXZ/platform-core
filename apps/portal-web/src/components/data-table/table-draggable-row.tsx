"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import type { CSSProperties, ReactElement } from "react";

interface TableDraggableRow {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The TableDraggableRow component is generic and can accept any type of data.
  children?: ReactElement[];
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
    <tr
      ref={(node) => {
        setNodeRef(node);
      }}
      style={style}
    >
      {children?.map((child, i) =>
        i === 0 ? (
          <td
            key={`row-${i + 1}`}
            {...listeners}
            {...attributes}
            aria-describedby="DndDescribedBy-0"
          >
            {child}
          </td>
        ) : (
          <td key={`row-${i + 1}`}>{child}</td>
        ),
      )}
    </tr>
  );
}

TableDraggableRow.displayName = "TableDraggableRow";

export default TableDraggableRow;

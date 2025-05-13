"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { TableRowProps } from "./table-row";
import type { CSSProperties, ReactElement } from "react";

export type TableDraggableRowProps = TableRowProps;

const TableDraggableRow = forwardRef<
  HTMLTableRowElement,
  TableDraggableRowProps
>(({ id, active, children, hover, className, ...props }, ref): ReactElement => {
  const classes = cn(className, {
    active,
    hover,
  });

  const {
    transform,
    transition,
    setNodeRef,
    isDragging,
    listeners,
    attributes,
  } = useSortable({
    id: id ?? "",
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
      {...props}
      className={classes}
      ref={(node) => {
        setNodeRef(node); // 将 setNodeRef 绑定到 <tr>
        if (ref) {
          // 如果外部也传递了 ref，则同时绑定
          if (typeof ref === "function") {
            ref(node);
          } else {
            ref.current = node;
          }
        }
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
});

TableDraggableRow.displayName = "TableDraggableRow";

export default TableDraggableRow;

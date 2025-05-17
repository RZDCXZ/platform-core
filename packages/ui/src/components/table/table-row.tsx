import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { ReactElement, TableHTMLAttributes } from "react";

export type TableRowProps = TableHTMLAttributes<HTMLTableRowElement> &
  IComponentBaseProps & {
    children?: ReactElement[];
    active?: boolean;
    hover?: boolean;
  };

const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ children, active, hover, className, ...props }, ref): ReactElement => {
    const classes = cn(className, {
      active,
      hover,
    });

    return (
      <tr {...props} className={classes} ref={ref}>
        {children?.map((child, i) => <td key={`row-${i + 1}`}>{child}</td>)}
      </tr>
    );
  },
);

TableRow.displayName = "TableRow";

export default TableRow;

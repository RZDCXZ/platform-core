import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentSize, IComponentBaseProps } from "../types";
import type { ReactElement, TableHTMLAttributes } from "react";

export type TableProps = TableHTMLAttributes<HTMLTableElement> &
  IComponentBaseProps & {
    size?: ComponentSize;
    zebra?: boolean;
    pinRows?: boolean;
    pinCols?: boolean;
  };

const Table = forwardRef<HTMLTableElement, TableProps>(
  (
    { children, size, zebra, pinRows, pinCols, dataTheme, className, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-table", className, {
      "ui-table-zebra": zebra,
      "ui-table-lg": size === "lg",
      "ui-table-md": size === "md",
      "ui-table-sm": size === "sm",
      "ui-table-xs": size === "xs",
      "ui-table-pin-rows": pinRows,
      "ui-table-pin-cols": pinCols,
    });

    return (
      <table {...props} className={classes} data-theme={dataTheme} ref={ref}>
        {children}
      </table>
    );
  },
);

Table.displayName = "Table";

export default Table;

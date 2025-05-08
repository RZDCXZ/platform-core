import { forwardRef } from "react";

import type { ReactElement, TableHTMLAttributes } from "react";

export type TableBodyProps = TableHTMLAttributes<HTMLTableSectionElement>;

const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ children, ...props }, ref): ReactElement => (
    <tbody {...props} ref={ref}>
      {children}
    </tbody>
  ),
);

TableBody.displayName = "TableBody";

export default TableBody;

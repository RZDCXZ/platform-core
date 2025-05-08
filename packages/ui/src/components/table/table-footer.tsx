import { forwardRef } from "react";

import type { IComponentBaseProps } from "../types";
import type { ReactElement, TableHTMLAttributes } from "react";

export type TableFooterProps = TableHTMLAttributes<HTMLTableSectionElement> &
  IComponentBaseProps & {
    children?: ReactElement[];
  };

const TableFooter = forwardRef<HTMLTableSectionElement, TableFooterProps>(
  ({ children, ...props }, ref): ReactElement => (
    <tfoot {...props} ref={ref}>
      <tr>{children?.map((child, i) => <th key={i}>{child}</th>)}</tr>
    </tfoot>
  ),
);

TableFooter.displayName = "TableFooter";

export default TableFooter;

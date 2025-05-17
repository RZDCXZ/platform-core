import { forwardRef } from "react";

import type { ReactElement, ReactNode, TableHTMLAttributes } from "react";

export type TableHeadProps = TableHTMLAttributes<HTMLTableRowElement> & {
  children?: ReactNode[];
};

const TableHead = forwardRef<HTMLTableRowElement, TableHeadProps>(
  ({ children, ...props }, ref): ReactElement => (
    <tr {...props} ref={ref}>
      {children?.map((child, i) => <th key={i}>{child}</th>)}
    </tr>
  ),
);

TableHead.displayName = "TableHead";

export default TableHead;

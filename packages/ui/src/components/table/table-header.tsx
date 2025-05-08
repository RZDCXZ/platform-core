import { forwardRef } from "react";

import type { ReactElement, ReactNode, TableHTMLAttributes } from "react";

export type TableHeaderProps = TableHTMLAttributes<HTMLTableSectionElement> & {
  children?: ReactNode[] | ReactNode;
};

const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ children, ...props }, ref): ReactElement => (
    <thead {...props} ref={ref}>
      {children}
    </thead>
  ),
);

TableHeader.displayName = "Table Header";

export default TableHeader;

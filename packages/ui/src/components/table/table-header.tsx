import type { ReactElement, ReactNode, TableHTMLAttributes } from "react";
import { forwardRef } from "react";

export type TableHeaderProps = TableHTMLAttributes<HTMLTableSectionElement> & {
  children?: ReactNode[] | ReactNode;
};

const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ children, ...props }, ref): ReactElement => {
    return (
      <thead {...props} ref={ref}>
        {children}
      </thead>
    );
  },
);

TableHeader.displayName = "Table Header";

export default TableHeader;

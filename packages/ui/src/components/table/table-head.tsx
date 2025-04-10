import type { ReactElement, ReactNode, TableHTMLAttributes } from "react";
import { forwardRef } from "react";

export type TableHeadProps = TableHTMLAttributes<HTMLTableRowElement> & {
  children?: ReactNode[];
};

const TableHead = forwardRef<HTMLTableRowElement, TableHeadProps>(
  ({ children, ...props }, ref): ReactElement => {
    return (
      <tr {...props} ref={ref}>
        {children?.map((child, i) => {
          // eslint-disable-next-line react/no-array-index-key -- 模板遗留问题，暂时忽略
          return <th key={i}>{child}</th>;
        })}
      </tr>
    );
  },
);

TableHead.displayName = "TableHead";

export default TableHead;

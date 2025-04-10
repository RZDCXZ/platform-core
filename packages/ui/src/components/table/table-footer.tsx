import type { ReactElement, TableHTMLAttributes } from "react";
import { forwardRef } from "react";

import type { IComponentBaseProps } from "../types";

export type TableFooterProps = TableHTMLAttributes<HTMLTableSectionElement> &
  IComponentBaseProps & {
    children?: ReactElement[];
  };

const TableFooter = forwardRef<HTMLTableSectionElement, TableFooterProps>(
  ({ children, ...props }, ref): ReactElement => {
    return (
      <tfoot {...props} ref={ref}>
        <tr>
          {children?.map((child, i) => {
            // eslint-disable-next-line react/no-array-index-key -- 模板遗留问题，暂时忽略
            return <th key={i}>{child}</th>;
          })}
        </tr>
      </tfoot>
    );
  },
);

TableFooter.displayName = "TableFooter";

export default TableFooter;

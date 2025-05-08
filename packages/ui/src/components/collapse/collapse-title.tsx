import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type CollapseTitleProps<T extends HTMLElement = HTMLDivElement> =
  HTMLAttributes<T> & IComponentBaseProps;

const classesFn = ({ className }: Pick<CollapseTitleProps, "className">) =>
  cn("ui-collapse-title", className);

function CollapseTitle({
  children,
  className,
  ...props
}: CollapseTitleProps): ReactElement {
  return (
    <div {...props} className={classesFn({ className })}>
      {children}
    </div>
  );
}

export default CollapseTitle;

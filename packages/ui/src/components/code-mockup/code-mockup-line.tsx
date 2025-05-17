import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentStatus, IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement, Ref } from "react";

export type CodeMockupLineProps = HTMLAttributes<HTMLPreElement> &
  IComponentBaseProps & {
    dataPrefix?: string | boolean;
    status?: ComponentStatus;
    innerProps?: HTMLAttributes<HTMLElement>;
    innerRef?: Ref<HTMLElement>;
  };

export const CodeMockupLine = forwardRef<HTMLPreElement, CodeMockupLineProps>(
  (
    {
      dataPrefix,
      dataTheme,
      status,
      className,
      children,
      innerProps,
      innerRef,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn(
      {
        "ui-bg-info": status === "info",
        "ui-bg-success": status === "success",
        "ui-bg-warning": status === "warning",
        "ui-bg-error": status === "error",
        "ui-text-info-content": status === "info",
        "ui-text-success-content": status === "success",
        "ui-text-warning-content": status === "warning",
        "ui-text-error-content": status === "error",
      },
      className,
    );

    const allProps = {
      ...props,
      className: classes,
      ...(dataPrefix !== false && { "data-prefix": dataPrefix || ">" }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 模板遗留问题，暂时忽略
    } as Record<string, any>;

    return (
      <pre {...allProps} className={classes} data-theme={dataTheme} ref={ref}>
        <code {...innerProps} ref={innerRef}>
          {children}
        </code>
      </pre>
    );
  },
);

CodeMockupLine.displayName = "CodeMockupLine";

export default CodeMockupLine;

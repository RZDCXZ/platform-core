import type { HTMLAttributes, ReactElement } from "react";
import { Children, cloneElement, forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

import type { CodeMockupLineProps } from "./code-mockup-line";

export type CodeMockupProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

const CodeMockup = forwardRef<HTMLDivElement, CodeMockupProps>(
  ({ dataTheme, className, children, ...props }, ref): ReactElement => {
    const classes = cn("ui-mockup-code", className);

    return (
      <div
        aria-label="Code mockup"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {Children.map(children, (child, index) => {
          const childComponent = child as ReactElement<CodeMockupLineProps>;
          return cloneElement(childComponent, {
            // eslint-disable-next-line react/no-array-index-key -- 模板遗留问题，暂时忽略
            key: index,
          });
        })}
      </div>
    );
  },
);

CodeMockup.displayName = "CodeMockup";

export default CodeMockup;

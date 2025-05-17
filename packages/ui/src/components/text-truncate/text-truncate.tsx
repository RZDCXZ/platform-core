import { forwardRef } from "react";

import { cn } from "../../helpers";
import { Tooltip } from "../tooltip";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type TextTruncateProps = Omit<HTMLAttributes<HTMLDivElement>, "color"> &
  IComponentBaseProps & {
    text: string;
    maxLength?: number;
    suffix?: string;
  };

const TextTruncate = forwardRef<HTMLDivElement, TextTruncateProps>(
  (
    { text, maxLength = 15, suffix = "...", className, ...props },
    ref,
  ): ReactElement => {
    const truncated =
      text && text.length > maxLength
        ? text.slice(0, maxLength) + suffix
        : text;
    return (
      <Tooltip message={text} position="top">
        <div {...props} className={cn("", className)} ref={ref}>
          {truncated}
        </div>
      </Tooltip>
    );
  },
);

TextTruncate.displayName = "TextTruncate";

export default TextTruncate;

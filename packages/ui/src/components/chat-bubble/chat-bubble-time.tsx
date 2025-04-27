import type { TimeHTMLAttributes } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type ChatBubbleTimeProps = TimeHTMLAttributes<HTMLTimeElement> &
  IComponentBaseProps;

const ChatBubbleTime = forwardRef<HTMLTimeElement, ChatBubbleTimeProps>(
  ({ className, ...props }, ref) => (
    <time
      {...props}
      className={cn("ui-text-xs ui-opacity-50", className)}
      ref={ref}
    />
  ),
);

ChatBubbleTime.displayName = "ChatBubbleTime";

export default ChatBubbleTime;

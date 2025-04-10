import type { HTMLAttributes } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type ChatBubbleFooterProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

const ChatBubbleFooter = forwardRef<HTMLDivElement, ChatBubbleFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      {...props}
      className={cn("ui-chat-footer ui-opacity-50", className)}
      ref={ref}
    />
  ),
);

ChatBubbleFooter.displayName = "ChatBubbleFooter";

export default ChatBubbleFooter;

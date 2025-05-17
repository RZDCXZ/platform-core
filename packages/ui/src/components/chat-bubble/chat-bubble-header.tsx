import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes } from "react";

export type ChatBubbleHeaderProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

const ChatBubbleHeader = forwardRef<HTMLDivElement, ChatBubbleHeaderProps>(
  ({ className, ...props }, ref) => (
    <div {...props} className={cn("ui-chat-header", className)} ref={ref} />
  ),
);

ChatBubbleHeader.displayName = "ChatBubbleHeader";

export default ChatBubbleHeader;

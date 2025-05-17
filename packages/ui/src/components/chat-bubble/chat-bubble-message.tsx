import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentColor, IComponentBaseProps } from "../types";
import type { HTMLAttributes } from "react";

export type ChatBubbleMessageProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    color?: ComponentColor;
  };

const ChatBubbleMessage = forwardRef<HTMLDivElement, ChatBubbleMessageProps>(
  ({ color, className, ...props }, ref) => {
    const classes = cn(
      "ui-chat-bubble",
      {
        "ui-chat-bubble-primary": color === "primary",
        "ui-chat-bubble-secondary": color === "secondary",
        "ui-chat-bubble-accent": color === "accent",
        "ui-chat-bubble-info": color === "info",
        "ui-chat-bubble-success": color === "success",
        "ui-chat-bubble-warning": color === "warning",
        "ui-chat-bubble-error": color === "error",
      },
      className,
    );

    return <div {...props} className={classes} ref={ref} />;
  },
);

ChatBubbleMessage.displayName = "ChatBubbleMessage";

export default ChatBubbleMessage;

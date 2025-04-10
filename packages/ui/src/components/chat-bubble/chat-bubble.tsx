import type { HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type ChatBubbleProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    end?: boolean;
  };

const ChatBubble = forwardRef<HTMLDivElement, ChatBubbleProps>(
  (
    { end = false, dataTheme, className, children, ...props },
    ref,
  ): ReactElement => (
    <div
      {...props}
      className={cn("ui-chat", `ui-chat-${end ? "end" : "start"}`, className)}
      data-theme={dataTheme}
      ref={ref}
    >
      {children}
    </div>
  ),
);

ChatBubble.displayName = "ChatBubble";

export default ChatBubble;

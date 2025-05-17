import { forwardRef } from "react";

import { cn } from "../../helpers";
import { Avatar } from "../avatar";

import type { AvatarProps } from "../avatar";
import type { IComponentBaseProps } from "../types";

export type ChatBubbleAvatarProps = AvatarProps & IComponentBaseProps;

const ChatBubbleAvatar = forwardRef<HTMLDivElement, ChatBubbleAvatarProps>(
  ({ size = "xs", shape = "circle", className, ...props }, ref) => (
    <Avatar
      shape={shape}
      size={size}
      {...props}
      className={cn("ui-chat-image", className)}
      ref={ref}
    />
  ),
);

ChatBubbleAvatar.displayName = "ChatBubbleAvatar";

export default ChatBubbleAvatar;

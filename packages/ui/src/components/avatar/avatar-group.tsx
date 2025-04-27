import type { HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { AvatarProps } from ".";

export type AvatarGroupProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactElement<AvatarProps>[];
};

const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ children, className, ...props }, ref): ReactElement => {
    const classes = cn("ui-avatar-group -ui-space-x-6", className);

    return (
      <div
        aria-label={`Group of ${children.length} avatar photos`}
        {...props}
        className={classes}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);

AvatarGroup.displayName = "AvatarGroup";

export default AvatarGroup;

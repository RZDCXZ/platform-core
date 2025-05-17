import { forwardRef } from "react";

import { classesFn } from "./dropdown";

import type { DropdownProps } from "./dropdown";
import type { ReactElement } from "react";

export type DropdownDetailsProps = Omit<
  DropdownProps<HTMLDetailsElement>,
  "item" | "hover"
>;
const DropdownDetails = forwardRef<HTMLDetailsElement, DropdownDetailsProps>(
  (
    {
      children,
      className,
      horizontal,
      vertical,
      end,
      dataTheme,
      open,
      ...props
    },
    ref,
  ): ReactElement => (
    <details
      role="listbox"
      {...props}
      className={classesFn({
        className,
        horizontal,
        vertical,
        open,
        end,
      })}
      data-theme={dataTheme}
      open={open}
      ref={ref}
    >
      {children}
    </details>
  ),
);

DropdownDetails.displayName = "Dropdown Details";

export default DropdownDetails;

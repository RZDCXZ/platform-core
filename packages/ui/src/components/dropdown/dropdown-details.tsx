import type { ReactElement } from "react";
import { forwardRef } from "react";

import type { DropdownProps } from "./dropdown";
import { classesFn } from "./dropdown";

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
  ): ReactElement => {
    return (
      <details
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- 模板遗留问题，暂时忽略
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
    );
  },
);

DropdownDetails.displayName = "Dropdown Details";

export default DropdownDetails;

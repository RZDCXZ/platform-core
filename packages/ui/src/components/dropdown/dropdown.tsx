import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement, ReactNode } from "react";

export type DropdownProps<T extends HTMLElement = HTMLDivElement> =
  HTMLAttributes<T> &
    IComponentBaseProps & {
      item?: ReactNode;
      horizontal?: "left" | "right";
      vertical?: "top" | "bottom";
      end?: boolean;
      hover?: boolean;
      open?: boolean;
    };

export const classesFn = ({
  className,
  horizontal,
  vertical,
  end,
  hover,
  open,
}: Pick<
  DropdownProps,
  "className" | "horizontal" | "vertical" | "end" | "hover" | "open"
>) =>
  cn("ui-dropdown", className, {
    "ui-dropdown-left": horizontal === "left",
    "ui-dropdown-right": horizontal === "right",
    "ui-dropdown-top": vertical === "top",
    "ui-dropdown-bottom": vertical === "bottom",
    "ui-dropdown-end": end,
    "ui-dropdown-hover": hover,
    "ui-dropdown-open": open,
  });

const Dropdown = forwardRef<HTMLDivElement, DropdownProps>(
  (
    {
      children,
      className,
      item,
      horizontal,
      vertical,
      end,
      hover,
      open,
      dataTheme,
      ...props
    },
    ref,
  ): ReactElement => (
    <div
      {...props}
      className={classesFn({
        className,
        horizontal,
        vertical,
        end,
        hover,
        open,
      })}
      data-theme={dataTheme}
      ref={ref}
    >
      {item ? (
        <>
          <label tabIndex={0}>{children}</label>
          <ul className="ui-dropdown-content">{item}</ul>
        </>
      ) : (
        <>{children}</>
      )}
    </div>
  ),
);

Dropdown.displayName = "Dropdown";

export default Dropdown;

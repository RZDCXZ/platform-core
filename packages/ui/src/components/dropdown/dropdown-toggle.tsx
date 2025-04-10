import type { LabelHTMLAttributes } from "react";

import { Button } from "../button";
import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";

export type DropdownToggleProps = Omit<
  LabelHTMLAttributes<HTMLLabelElement>,
  "color"
> &
  IComponentBaseProps & {
    color?: ComponentColor;
    size?: ComponentSize;
    button?: boolean;
    disabled?: boolean;
  };

function DropdownToggle({
  children,
  color,
  size,
  button = true,
  dataTheme,
  className,
  disabled,
  ...props
}: DropdownToggleProps) {
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 模板遗留问题，暂时忽略
    <label className={className} tabIndex={0} {...props}>
      {button ? (
        <Button
          color={color}
          dataTheme={dataTheme}
          disabled={disabled}
          size={size}
          type="button"
        >
          {children}
        </Button>
      ) : (
        children
      )}
    </label>
  );
}

export default DropdownToggle;

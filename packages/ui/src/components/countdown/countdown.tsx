import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type CountdownProps = HTMLAttributes<HTMLSpanElement> &
  IComponentBaseProps & {
    value: number;
  };

function Countdown({
  value,
  dataTheme,
  className,
  ...props
}: CountdownProps): ReactElement {
  const classes = cn("ui-countdown", className);
  const displayedValue = Math.min(99, Math.max(0, value));
  const countdownStyle: Record<string, number> = { "--value": displayedValue };

  return (
    <span role="timer" {...props} className={classes} data-theme={dataTheme}>
      <span style={countdownStyle} />
    </span>
  );
}

export default Countdown;

import { forwardRef } from "react";

import { Button } from "../button";

import type { ButtonProps } from "../button";
import type { ReactElement } from "react";

export type DropdownSummaryProps = Omit<ButtonProps, "tag">;
export const DropdownSummary = forwardRef<HTMLElement, DropdownSummaryProps>(
  // @ts-expect-error -- 历史遗留问题，暂时忽略
  (props, ref): ReactElement => <Button {...props} ref={ref} tag="summary" />,
);

DropdownSummary.displayName = "Dropdown Summary";

export default DropdownSummary;

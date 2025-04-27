import type { ReactElement } from "react";
import { forwardRef } from "react";

import type { ButtonProps } from "../button";
import { Button } from "../button";

export type DropdownSummaryProps = Omit<ButtonProps, "tag">;
export const DropdownSummary = forwardRef<HTMLElement, DropdownSummaryProps>(
  (props, ref): ReactElement => {
    // @ts-expect-error -- 模板遗留问题，暂时忽略
    return <Button {...props} ref={ref} tag="summary" />;
  },
);

DropdownSummary.displayName = "Dropdown Summary";

export default DropdownSummary;

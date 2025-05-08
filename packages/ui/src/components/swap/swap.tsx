import { forwardRef } from "react";

import { cn } from "../../helpers";
import { wrapWithElementIfInvalid } from "../utils";

import type { IComponentBaseProps } from "../types";
import type {
  FormEventHandler,
  LabelHTMLAttributes,
  MouseEventHandler,
  ReactElement,
  ReactNode,
} from "react";

export type SwapProps = Omit<
  LabelHTMLAttributes<HTMLLabelElement>,
  "onClick" | "onChange"
> &
  IComponentBaseProps & {
    onElement: ReactNode | ReactNode[];
    offElement: ReactNode | ReactNode[];
    active?: boolean;
    rotate?: boolean;
    flip?: boolean;
    onClick?: MouseEventHandler<HTMLInputElement>;
    onChange?: FormEventHandler<HTMLInputElement>;
  };

const Swap = forwardRef<HTMLLabelElement, SwapProps>(
  (
    {
      onElement,
      offElement,
      active,
      rotate,
      flip,
      dataTheme,
      className,
      onClick,
      onChange,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-swap", className, {
      "ui-swap-active": active,
      "ui-swap-rotate": rotate,
      "ui-swap-flip": flip,
    });

    // These next two pieces allow classname to be added to valid elements, or wrap invalid elements with a div and the classname
    const onEl = wrapWithElementIfInvalid({
      node: onElement,
      wrapper: <div />,
      props: { className: "ui-swap-on" },
    });

    const offEl = wrapWithElementIfInvalid({
      node: offElement,
      wrapper: <div />,
      props: { className: "ui-swap-off" },
    });

    return (
      <label {...props} className={classes} data-theme={dataTheme} ref={ref}>
        <input onChange={onChange} onClick={onClick} type="checkbox" />
        {onEl}
        {offEl}
      </label>
    );
  },
);

Swap.displayName = "Swap";

export default Swap;

import type { ImgHTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type MaskProps = ImgHTMLAttributes<HTMLImageElement> &
  IComponentBaseProps & {
    variant?:
      | "squircle"
      | "heart"
      | "hexagon"
      | "hexagon-2"
      | "decagon"
      | "pentagon"
      | "diamond"
      | "square"
      | "circle"
      | "parallelogram"
      | "parallelogram-2"
      | "parallelogram-3"
      | "parallelogram-4"
      | "star"
      | "star-2"
      | "triangle"
      | "triangle-2"
      | "triangle-3"
      | "triangle-4"
      | "half-1"
      | "half-2";
  };
export const maskClassesFn = ({
  className,
  variant,
}: Pick<MaskProps, "className" | "variant"> = {}) =>
  cn("ui-mask", className, {
    "ui-mask-squircle": variant === "squircle",
    "ui-mask-heart": variant === "heart",
    "ui-mask-hexagon": variant === "hexagon",
    "ui-mask-hexagon-2": variant === "hexagon-2",
    "ui-mask-decagon": variant === "decagon",
    "ui-mask-pentagon": variant === "pentagon",
    "ui-mask-diamond": variant === "diamond",
    "ui-mask-square": variant === "square",
    "ui-mask-circle": variant === "circle",
    "ui-mask-parallelogram": variant === "parallelogram",
    "ui-mask-parallelogram-2": variant === "parallelogram-2",
    "ui-mask-parallelogram-3": variant === "parallelogram-3",
    "ui-mask-parallelogram-4": variant === "parallelogram-4",
    "ui-mask-star": variant === "star",
    "ui-mask-star-2": variant === "star-2",
    "ui-mask-triangle": variant === "triangle",
    "ui-mask-triangle-2": variant === "triangle-2",
    "ui-mask-triangle-3": variant === "triangle-3",
    "ui-mask-triangle-4": variant === "triangle-4",
    "ui-mask-half-1": variant === "half-1",
    "ui-mask-half-2": variant === "half-2",
  });

const Mask = forwardRef<HTMLImageElement, MaskProps>(
  ({ src, variant, dataTheme, className, ...props }, ref): ReactElement => {
    return (
      <img
        alt="Mask"
        {...props}
        className={maskClassesFn({ className, variant })}
        data-theme={dataTheme}
        ref={ref}
        src={src}
      />
    );
  },
);
Mask.displayName = "Mask";

export default Mask;

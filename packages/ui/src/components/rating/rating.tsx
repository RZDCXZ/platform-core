import { Children, cloneElement, forwardRef } from "react";

import RatingItem from "./rating-item";
import { cn } from "../../helpers";

import type { ComponentSize, IComponentBaseProps } from "../types";
import type { RatingItemProps } from "./rating-item";
import type { HTMLAttributes, ReactElement } from "react";

export type RatingProps = Omit<HTMLAttributes<HTMLDivElement>, "onChange"> &
  IComponentBaseProps & {
    size?: ComponentSize;
    half?: boolean;
    hidden?: boolean;
    value: number;
    onChange?: (newRating: number) => void;
  };

const Rating = forwardRef<HTMLDivElement, RatingProps>(
  (
    {
      children,
      size,
      half,
      hidden,
      dataTheme,
      className,
      value,
      onChange,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-rating", className, {
      "ui-rating-lg": size === "lg",
      "ui-rating-md": size === "md",
      "ui-rating-sm": size === "sm",
      "ui-rating-xs": size === "xs",
      "ui-rating-half": half,
      "ui-rating-hidden": hidden || value === 0,
    });

    return (
      <div
        aria-label="Rating"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {value === 0 && (
          <RatingItem checked className={cn(classes, "ui-hidden")} readOnly />
        )}
        {Children.map(children, (child, index) => {
          const childComponent = child as ReactElement<RatingItemProps>;
          return cloneElement(childComponent, {
            // eslint-disable-next-line react/no-array-index-key -- 模板遗留问题，暂时忽略
            key: index + value,
            checked: value === index + 1,
            // eslint-disable-next-line eqeqeq -- 模板遗留问题，暂时忽略
            readOnly: onChange == null,
            onChange: () => {
              onChange?.(index + 1);
            },
          });
        })}
      </div>
    );
  },
);

Rating.displayName = "Rating";

export default Rating;

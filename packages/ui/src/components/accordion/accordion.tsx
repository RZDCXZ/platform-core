import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type AccordionProps = Omit<HTMLAttributes<HTMLInputElement>, "type"> &
  IComponentBaseProps & {
    /**
     * 自定义类名，用于添加额外的样式
     * */
    name?: string;

    /**
     * 折叠图标
     */
    icon?: "arrow" | "plus";
  };

const Accordion = forwardRef<HTMLInputElement, AccordionProps>(
  (
    { name = "accordion", icon, dataTheme, className, children, ...props },
    ref,
  ): ReactElement => {
    const classes = cn(
      "ui-collapse",
      {
        "ui-collapse-arrow": icon === "arrow",
        "ui-collapse-plus": icon === "plus",
      },
      className,
    );

    return (
      <div className={classes} data-theme={dataTheme}>
        <input
          {...props}
          aria-label="Accordion radio"
          name={name}
          ref={ref}
          type="radio"
        />
        {children}
      </div>
    );
  },
);

Accordion.displayName = "Accordion";

export default Accordion;

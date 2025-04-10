import type { HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

import type { StatSectionProps } from "./stat-section";
import StatSection from "./stat-section";

export type StatProps = HTMLAttributes<HTMLDivElement> & IComponentBaseProps;

const Stat = forwardRef<HTMLDivElement, StatProps>(
  ({ dataTheme, className, ...props }, ref): ReactElement => {
    const classes = cn("ui-stat", className);

    return (
      <div {...props} className={classes} data-theme={dataTheme} ref={ref} />
    );
  },
);

const StatTitle = forwardRef<HTMLDivElement, Omit<StatSectionProps, "section">>(
  (props, ref) => <StatSection {...props} ref={ref} section="title" />,
);

const StatValue = forwardRef<HTMLDivElement, Omit<StatSectionProps, "section">>(
  (props, ref) => <StatSection {...props} ref={ref} section="value" />,
);

const StatDesc = forwardRef<HTMLDivElement, Omit<StatSectionProps, "section">>(
  (props, ref) => <StatSection {...props} ref={ref} section="desc" />,
);

const StatFigure = forwardRef<
  HTMLDivElement,
  Omit<StatSectionProps, "section">
>((props, ref) => <StatSection {...props} ref={ref} section="figure" />);

const StatActions = forwardRef<
  HTMLDivElement,
  Omit<StatSectionProps, "section">
>((props, ref) => <StatSection {...props} ref={ref} section="actions" />);

Stat.displayName = "Stat";
StatTitle.displayName = "StatTitle";
StatValue.displayName = "StatValue";
StatDesc.displayName = "StatDesc";
StatFigure.displayName = "StatFigure";
StatActions.displayName = "StatActions";

export default Stat;

export { StatActions, StatDesc, StatFigure, StatTitle, StatValue };

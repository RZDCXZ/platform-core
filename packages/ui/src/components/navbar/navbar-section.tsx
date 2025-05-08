import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { NavbarProps } from "./navbar";
import type { ReactElement } from "react";

export type NavbarSectionProps = NavbarProps & {
  section: "start" | "center" | "end";
};

const NavbarSection = forwardRef<HTMLDivElement, NavbarSectionProps>(
  ({ children, section, dataTheme, className, style }, ref): ReactElement => {
    const classes = cn(className, {
      "ui-navbar-start": section === "start",
      "ui-navbar-center": section === "center",
      "ui-navbar-end": section === "end",
    });

    return (
      <div className={classes} data-theme={dataTheme} ref={ref} style={style}>
        {children}
      </div>
    );
  },
);

NavbarSection.displayName = "NavbarSection";

export default NavbarSection;

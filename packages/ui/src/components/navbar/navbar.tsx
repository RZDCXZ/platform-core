import type { HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

import type { NavbarSectionProps } from "./navbar-section";
import NavbarSection from "./navbar-section";

export type NavbarProps = HTMLAttributes<HTMLDivElement> & IComponentBaseProps;

const Navbar = forwardRef<HTMLDivElement, NavbarProps>(
  ({ children, dataTheme, className, ...props }, ref): ReactElement => {
    const classes = cn("ui-navbar", className);

    return (
      <div
        aria-label="Navbar"
        role="navigation"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);

const NavbarStart = forwardRef<
  HTMLDivElement,
  Omit<NavbarSectionProps, "section">
>((props, ref) => <NavbarSection {...props} ref={ref} section="start" />);

const NavbarCenter = forwardRef<
  HTMLDivElement,
  Omit<NavbarSectionProps, "section">
>((props, ref) => <NavbarSection {...props} ref={ref} section="center" />);

const NavbarEnd = forwardRef<
  HTMLDivElement,
  Omit<NavbarSectionProps, "section">
>((props, ref) => <NavbarSection {...props} ref={ref} section="end" />);

Navbar.displayName = "Navbar";
NavbarStart.displayName = "NavbarStart";
NavbarCenter.displayName = "NavbarCenter";
NavbarEnd.displayName = "NavbarEnd";

export default Navbar;

export { NavbarCenter, NavbarEnd, NavbarStart };

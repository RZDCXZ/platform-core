import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type ModalLegacyProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    open?: boolean;
    responsive?: boolean;
    onClickBackdrop?: () => void;
  };

const ModalLegacy = forwardRef<HTMLDivElement, ModalLegacyProps>(
  (
    {
      children,
      open,
      responsive,
      onClickBackdrop,
      dataTheme,
      className,
      ...props
    },
    ref,
  ): ReactElement => {
    const containerClasses = cn("ui-modal", {
      "ui-modal-open": open,
      "ui-modal-bottom sm:ui-modal-middle": responsive,
    });

    const bodyClasses = cn("ui-modal-box", className);

    return (
      <div
        aria-hidden={!open}
        aria-label="Modal"
        aria-modal={open}
        className={containerClasses}
        data-theme={dataTheme}
        onClick={(e) => {
          e.stopPropagation();
          if (e.target === e.currentTarget) {
            e.stopPropagation();
            if (onClickBackdrop) {
              onClickBackdrop();
            }
          }
        }}
      >
        <div
          {...props}
          className={bodyClasses}
          data-theme={dataTheme}
          ref={ref}
        >
          {children}
        </div>
      </div>
    );
  },
);

ModalLegacy.displayName = "ModalLegacy";
export default ModalLegacy;

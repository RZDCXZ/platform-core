import { forwardRef, useEffect } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type ModalProps = HTMLAttributes<HTMLDialogElement> &
  IComponentBaseProps & {
    open?: boolean;
    responsive?: boolean;
    backdrop?: boolean;
    onClose?: () => void;
  };

const Modal = forwardRef<HTMLDialogElement, ModalProps>(
  (
    {
      children,
      open,
      responsive,
      onClose,
      backdrop = true,
      dataTheme,
      className,
      ...props
    },
    ref,
  ): ReactElement => {
    useEffect(() => {
      if (!ref || typeof ref === "function") return;
      const dialog = ref.current;
      if (!dialog) return;

      const handleClose = () => {
        onClose?.();
      };

      dialog.addEventListener("close", handleClose);

      return () => {
        dialog.removeEventListener("close", handleClose);
      };
    }, [ref, onClose]);

    const containerClasses = cn("ui-modal", {
      "ui-modal-open": open,
      "ui-modal-bottom sm:ui-modal-middle": responsive,
    });

    const bodyClasses = cn("ui-modal-box", className);

    return (
      <dialog
        {...props}
        aria-label="Modal"
        aria-modal={open}
        className={containerClasses}
        data-theme={dataTheme}
        open={open}
        ref={ref}
        // aria-hidden={!open}
      >
        <div
          className={bodyClasses}
          data-cy="dialog-box"
          data-theme={dataTheme}
        >
          {children}
        </div>
        {backdrop ? (
          <form className="ui-modal-backdrop" method="dialog">
            <button>close</button>
          </form>
        ) : null}
      </dialog>
    );
  },
);

Modal.displayName = "Modal";

export default Modal;

export type DialogProps = Omit<ModalProps, "ref">;

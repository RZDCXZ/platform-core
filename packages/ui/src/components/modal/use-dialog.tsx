"use client";

import { useCallback, useRef } from "react";

import Modal from "./modal";

import type { DialogProps } from "./modal";

export const useDialog = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const handleShow = useCallback(() => {
    dialogRef.current?.showModal();
  }, [dialogRef]);

  const handleHide = useCallback(() => {
    dialogRef.current?.close();
  }, [dialogRef]);

  function Dialog({ children, ...props }: DialogProps) {
    return (
      <Modal {...props} ref={dialogRef}>
        {children}
      </Modal>
    );
  }
  Dialog.displayName = "Dialog";
  return {
    dialogRef,
    Dialog,
    handleShow,
    handleHide,
  };
};

import { type ReactNode, createContext, useContext } from "react";
import { type UseFormReturn, type FieldValues } from "react-hook-form";

import { cn } from "@repo/ui/helpers";

import { Button } from "../button";
import { X } from "../icons";
import {
  Modal,
  ModalBody,
  ModalHeader,
  useDialog,
  ModalActions,
} from "../modal";

export interface ModalFormEditorProps<T extends FieldValues> {
  onSubmit: (data: T) => Promise<void> | void;
  title?: string;
  form: UseFormReturn<T>;
  className?: string;
}

export interface ModalFormEditorTriggerProps {
  children: ReactNode;
}

export interface ModalFormEditorFormProps<T extends FieldValues> {
  children: ReactNode | ((form: UseFormReturn<T>) => ReactNode);
}

export interface ModalFormEditorContextValue<T extends FieldValues> {
  dialog: ReturnType<typeof useDialog>;
  form: UseFormReturn<T>;
  handleSubmit: (data: T) => Promise<void> | void;
  title?: string;
  className?: string;
}

const ModalFormEditorContext = createContext<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- any
  ModalFormEditorContextValue<any> | undefined
>(undefined);

function useModalFormEditorContext<T extends FieldValues>() {
  const context = useContext(ModalFormEditorContext);
  if (!context) {
    throw new Error(
      "useModalFormEditorContext must be used within a ModalFormEditorProvider",
    );
  }
  return context as ModalFormEditorContextValue<T>;
}

export function ModalFormEditor<T extends FieldValues>({
  onSubmit,
  title = "编辑表单",
  children,
  form,
  className = "",
}: ModalFormEditorProps<T> & { children: ReactNode }) {
  const dialog = useDialog();

  const handleSubmit = async (data: T) => {
    try {
      await onSubmit(data);
      dialog.handleHide();
    } catch (error) {
      /* eslint-disable-next-line no-console -- Error logging is necessary for debugging form submission issues */
      console.error("Form submission error:", error);
      form.reset();
    }
  };

  return (
    <ModalFormEditorContext.Provider
      value={{
        dialog,
        form,
        handleSubmit,
        title,
        className,
      }}
    >
      {children}
    </ModalFormEditorContext.Provider>
  );
}

export function ModalFormEditorTrigger({
  children,
}: ModalFormEditorTriggerProps) {
  const { dialog } = useModalFormEditorContext();

  return <div onClick={dialog.handleShow}>{children}</div>;
}

export function ModalFormEditorForm<T extends FieldValues>({
  children,
}: ModalFormEditorFormProps<T>) {
  const { dialog, form, handleSubmit, title, className } =
    useModalFormEditorContext<T>();

  return (
    <Modal className={cn(className)} ref={dialog.dialogRef}>
      <form method="dialog">
        <Button
          aria-label="Close modal"
          className="ui-absolute ui-right-2 ui-top-2"
          color="ghost"
          shape="circle"
          size="sm"
        >
          <X className="ui-h-4" />
        </Button>
      </form>
      <form noValidate onSubmit={form.handleSubmit(handleSubmit)}>
        <ModalHeader className="font-bold">{title}</ModalHeader>
        <ModalBody>
          <div className="ui-space-y-4">
            {typeof children === "function" ? children(form) : children}
          </div>
        </ModalBody>
        <ModalActions>
          <Button
            className="ui-mr-2"
            color="neutral"
            loading={form.formState.isSubmitting}
            size="sm"
            type="submit"
          >
            确定
          </Button>
          <Button
            onClick={dialog.handleHide}
            size="sm"
            type="button"
            variant="outline"
          >
            取消
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}

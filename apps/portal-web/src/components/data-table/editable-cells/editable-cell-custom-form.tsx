"use client";

import { useState } from "react";

import { type TableType } from "@/components/data-table/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface EditableCellCustomFormProps {
  title: string;
  onSubmit: () => boolean | Promise<boolean>;
  onEdit?: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型不固定
  renderView: () => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型不固定
  renderEdit: () => any;
  table?: TableType;
}

export function EditableCellCustomForm({
  title,
  onSubmit,
  onEdit,
  renderView,
  renderEdit,
  table,
}: EditableCellCustomFormProps) {
  const disableEdit = table?.options.meta?.context.disableEdit;
  const [open, setOpen] = useState(false);
  return (
    <div className="size-full">
      <div className="flex items-center justify-start gap-1">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="link">查看</Button>
          </DialogTrigger>
          <DialogContent className="w-[800px]! max-w-[800px]!">
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              {renderView()}
            </DialogHeader>
          </DialogContent>
        </Dialog>

        {!disableEdit && (
          <Button
            variant="link"
            onClick={() => {
              setOpen(true);
              onEdit?.();
            }}
          >
            编辑
          </Button>
        )}
      </div>
      <Dialog
        open={open}
        onOpenChange={(_open) => {
          setOpen(_open);
          onEdit?.();
        }}
      >
        <DialogContent className="w-[800px]! max-w-[800px]!">
          <form
            onSubmit={async () => {
              const shouldClose = await onSubmit();
              if (shouldClose) {
                setOpen(false);
              }
            }}
          >
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
            </DialogHeader>
            {renderEdit()}
            <DialogFooter>
              <DialogClose>
                <Button
                  color="error"
                  data-cy="delete-confirmation-cancel"
                  size="sm"
                >
                  取消
                </Button>
              </DialogClose>
              <Button
                color="primary"
                data-cy="delete-confirmation"
                size="sm"
                type="submit"
              >
                确定
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

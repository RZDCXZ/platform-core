"use client";

import { Check, Eye, Loader2, PenLine, X } from "lucide-react";
import { useState } from "react";

import { type TableType } from "@/components/data-table/types";
import TextTruncate from "@/components/text-truncate/text-truncate";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface EditableCellCustomFormProps {
  title: string;
  onSubmit: () => boolean | Promise<boolean>;
  onEdit?: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型不固定
  renderView: () => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型不固定
  renderEdit: () => any;
  table?: TableType;
  classNames?: {
    title?: string;
    editContent?: string;
    viewContent?: string;
  };
  hideView?: boolean;
}

export function EditableCellCustomForm({
  title,
  onSubmit,
  onEdit,
  renderView,
  renderEdit,
  table,
  classNames,
  hideView = false,
}: EditableCellCustomFormProps) {
  const disableEdit = table?.options.meta?.context.disableEdit;
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  return (
    <div className="size-full">
      <div className="flex items-center justify-start gap-1">
        {!hideView && (
          <Dialog>
            <Tooltip>
              <TooltipTrigger asChild>
                <DialogTrigger asChild>
                  <Button variant="ghost">
                    <Eye size={16} />
                  </Button>
                </DialogTrigger>
              </TooltipTrigger>
              <TooltipContent>查看</TooltipContent>
            </Tooltip>
            <DialogContent
              className={cn(
                "w-[800px]! max-w-[800px]! max-h-[90vh] overflow-y-auto px-0 pb-3 pt-4",
                classNames?.viewContent,
              )}
            >
              <DialogHeader className="gap-0">
                <DialogTitle
                  className={cn(
                    "border-border border-b-[0.5px] px-5 pb-4 text-sm font-medium leading-5 pr-10",
                    classNames?.title,
                  )}
                >
                  <TextTruncate text={`查看${title}`} lines={1} />
                </DialogTitle>
              </DialogHeader>
              <DialogBody className="p-0">
                {renderView()}
              </DialogBody>
            </DialogContent>
          </Dialog>
        )}

        {!disableEdit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                onClick={() => {
                  setOpen(true);
                  setIsLoading(false);
                  onEdit?.();
                }}
              >
                <PenLine size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>编辑</TooltipContent>
          </Tooltip>
        )}
      </div>
      <Dialog
        open={open}
        onOpenChange={(_open) => {
          setOpen(_open);
          onEdit?.();
        }}
      >
        <DialogContent
          className={cn(
            "w-[800px]! max-w-[800px]! max-h-[90vh] overflow-y-auto px-0 pb-3 pt-4",
            classNames?.editContent,
          )}
        >
          <DialogHeader className="gap-0">
            <DialogTitle
              className={cn(
                "border-border border-b-[0.5px] px-5 pb-4 text-sm font-medium leading-5 pr-10",
                classNames?.title,
              )}
            >
              <TextTruncate text={`编辑${title}`} lines={1} />
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={async (e) => {
              setIsLoading(true);
              e.preventDefault();
              await new Promise<void>((resolve) => {
                setTimeout(async () => {
                  const shouldClose = await onSubmit();
                  if (shouldClose) setOpen(false);
                  resolve();
                }, 500);
              });
              setIsLoading(false);
            }}
            className="contents"
          >
            <DialogBody className="p-0">
              {renderEdit()}
            </DialogBody>
            <DialogFooter className="border-border border-t-[0.5px] px-5 pt-3">
              <Button
                data-cy="delete-confirmation"
                size="sm"
                type="submit"
                className="gap-[6px] rounded-lg"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <Check size={16} />
                )}
                确定
              </Button>
              <DialogClose asChild>
                <Button
                  data-cy="delete-confirmation-cancel"
                  size="sm"
                  variant="outline"
                  className="gap-[6px] rounded-lg"
                >
                  <X size={16} />
                  取消
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

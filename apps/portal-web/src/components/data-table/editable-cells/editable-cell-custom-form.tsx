"use client";

import { Eye, PenLine } from "lucide-react";
import { useState } from "react";

import { type TableType } from "@/components/data-table/types";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { Button } from "@/components/ui/button";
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
  const [viewOpen, setViewOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEditOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    onEdit?.();
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    await new Promise<void>((resolve) => {
      setTimeout(async () => {
        const shouldClose = await onSubmit();
        if (shouldClose) handleEditOpenChange(false);
        resolve();
      }, 500);
    });
    setIsLoading(false);
  };

  return (
    <div className="size-full">
      <div className="flex items-center justify-start gap-1">
        {!hideView && (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" onClick={() => setViewOpen(true)}>
                  <Eye size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>查看</TooltipContent>
            </Tooltip>
            <BaseDialog
              open={viewOpen}
              onOpenChange={setViewOpen}
              title={`查看${title}`}
              classNames={{
                content: cn(
                  "w-[800px]! max-w-[800px]! max-h-[90vh] overflow-y-auto px-0 gap-4",
                  classNames?.viewContent,
                ),
                header: "gap-0",
                body: "p-0",
                title: cn("text-sm font-medium leading-5", classNames?.title),
              }}
            >
              {renderView()}
            </BaseDialog>
          </>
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
      <BaseDialog
        open={open}
        onOpenChange={handleEditOpenChange}
        title={`编辑${title}`}
        classNames={{
          content: cn(
            "w-[800px]! max-w-[800px]! max-h-[90vh] overflow-y-auto px-0 gap-4",
            classNames?.editContent,
          ),
          header: "gap-0",
          body: "p-0",
          title: cn("text-sm font-medium leading-5", classNames?.title),
        }}
        buttons={{
          showConfirm: true,
          showCancel: true,
          confirmLoading: isLoading,
          onConfirm: handleSubmit,
        }}
      >
        {renderEdit()}
      </BaseDialog>
    </div>
  );
}

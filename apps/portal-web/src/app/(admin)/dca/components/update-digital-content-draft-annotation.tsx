"use client";

import { Loader2, Check, X } from "lucide-react";

import { FormTextarea } from "@/components/forms/textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";

import type { ReactNode } from "react";
import type { UseFormReturn } from "react-hook-form";

interface UpdateDigitalContentDraftAnnotationProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  isLoading: boolean;
  editForm: UseFormReturn<{ annotation: string }>;
  handleEditAnnotation: (e: React.FormEvent<HTMLFormElement>) => void;
  title?: ReactNode;
  placeholder?: string;
}

export function UpdateDigitalContentDraftAnnotation({
  open,
  setOpen,
  isLoading,
  editForm,
  handleEditAnnotation,
  title = "",
  placeholder = "请输入",
}: UpdateDigitalContentDraftAnnotationProps) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">{title}</DialogTitle>
        </DialogHeader>
        <Form {...editForm}>
          <form onSubmit={handleEditAnnotation}>
            <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
              <FormTextarea
                className="placeholder:text-foreground/40! focus-visible:border-ring-0 focus-visible:ring-0"
                name="annotation"
                control={editForm.control}
                placeholder={placeholder}
              />
            </div>
            <DialogFooter className="gap-3 px-5 py-3">
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
                className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                确定
              </Button>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
                >
                  <X className="size-4" />
                  取消
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

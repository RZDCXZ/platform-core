"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";

import { supportFormSchema, SupportFormSchemaType } from "./schema";

interface FaqFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (title: string) => Promise<boolean>;
  defaultValue?: string;
}

export function FaqFormDialog({
  open,
  onOpenChange,
  onConfirm,
  defaultValue = "",
}: FaqFormDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<SupportFormSchemaType>({
    resolver: zodResolver(supportFormSchema),
    defaultValues: {
      title: defaultValue,
    },
  });

  const { handleSubmit, reset } = form;

  useEffect(() => {
    reset({ title: defaultValue });
  }, [defaultValue, reset]);

  // 当对话框打开时重置表单
  useEffect(() => {
    if (open) {
      reset({ title: defaultValue });
    }
  }, [open, defaultValue, reset]);

  const handleFormSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const success = await onConfirm(data.title);
    setIsLoading(false);

    if (success) {
      reset();
      onOpenChange(false);
    }
  });

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-card flex flex-col gap-0 p-0">
        <DialogHeader className="border-border border-b-[0.5px] px-5 py-4">
          <DialogTitle className="text-sm font-medium">分类命名</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleFormSubmit} className="contents">
            <DialogBody className="p-0">
              <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
                <FormInput
                  name="title"
                  label="分类名"
                  control={form.control}
                  placeholder="请输入"
                />
              </div>
            </DialogBody>
            <DialogFooter className="gap-3 px-5 py-3">
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
                className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
              >
                {isLoading ? (
                  <Loader2 size={16} className="size-4 animate-spin" />
                ) : (
                  <Check size={16} className="size-4" />
                )}
                确定
              </Button>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
                  disabled={isLoading}
                >
                  <X size={16} className="size-4" />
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

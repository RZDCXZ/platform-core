"use client";

import { Loader2, Check, X } from "lucide-react";
import { useEffect } from "react";

import { FormInput } from "@/components/forms/input";
import { FormNumberInput } from "@/components/forms/number-input";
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

import type { UseFormReturn } from "react-hook-form";

interface BatchAssignProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  isLoading: boolean;
  batchAssignForm: UseFormReturn<{ email: string; count: number }>;
  handleBatchAssign: (e: React.FormEvent<HTMLFormElement>) => void;
  toatal?: number;
}

export function BatchAssignDialog({
  open,
  setOpen,
  isLoading,
  batchAssignForm,
  handleBatchAssign,
  toatal,
}: BatchAssignProps) {
  useEffect(() => {
    if (!open) {
      batchAssignForm.reset({
        email: "",
        count: undefined,
      });
    }
  }, [open, batchAssignForm]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">批量分配</DialogTitle>
        </DialogHeader>
        <Form {...batchAssignForm}>
          <form onSubmit={handleBatchAssign}>
            <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
              <div className="text-sm">
                将当前筛选条件下的任务 (共{toatal}项) 分配给:
              </div>
              <FormInput
                name="email"
                label="评审人"
                control={batchAssignForm.control}
                placeholder="请输入登录邮箱"
                allowClear
              />
              <FormNumberInput
                classNames={{
                  input:
                    "placeholder:text-foreground/40! focus-visible:border-ring-0 border-foreground/10! border-[0.5px]! rounded-lg shadow-none",
                }}
                name="count"
                label="分配数量"
                control={batchAssignForm.control}
                placeholder="请输入"
                min={1}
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

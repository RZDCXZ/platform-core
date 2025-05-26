"use client";

import { Check, Loader2, X } from "lucide-react";

import { FormInput } from "@/components/forms/input";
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

import { useVoice } from "./use-voice";

export function CreateVoiceModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    form,
    handleCreateVoice,
    isLoading,
  } = useVoice();
  return (
    <Dialog
      open={showCreateModal}
      onOpenChange={(open) => {
        if (!open) {
          form.reset();
        }
        setShowCreateModal(open);
      }}
    >
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-border border-b-[0.5px] px-5 py-4">
          <DialogTitle className="text-sm font-normal">创建声音</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleCreateVoice}>
            <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
              <FormInput
                name="name"
                placeholder="请输入"
                label="声音名称"
                control={form.control}
              />
            </div>
            <DialogFooter className="gap-3 px-5 py-3">
              <Button
                color="primary"
                disabled={isLoading}
                type="submit"
                size="sm"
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

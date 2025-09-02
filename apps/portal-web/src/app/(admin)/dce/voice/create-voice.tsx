"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";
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
import { useToast } from "@/hooks/use-toast";

import { createVoiceAction } from "./action";
import { createVoiceSchema, type VoiceCreateSchemaType } from "./schema";
import { useVoice } from "./use-voice";

interface CreateVoiceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateVoiceModal({
  open,
  onOpenChange,
}: CreateVoiceModalProps) {
  const toaster = useToast();
  const { reset: resetSearch } = useVoice();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<VoiceCreateSchemaType>({
    resolver: zodResolver(createVoiceSchema),
    defaultValues: {
      name: "",
    },
  });

  const { handleSubmit, setError, reset } = form;

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof VoiceCreateSchemaType, { message: value });
    });
  };

  const handleCreateVoice = handleSubmit(async (data) => {
    setIsLoading(true);
    try {
      const response = await createVoiceAction(data);
      if (response.success) {
        toaster.success("声音创建成功");
        reset();
        resetSearch();
        onOpenChange(false);
      } else if (response.errors) {
        setErrors(response.errors);
      } else {
        toaster.error(response.message || "声音创建失败");
      }
    } finally {
      setIsLoading(false);
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          form.reset();
        }
        onOpenChange(isOpen);
      }}
    >
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-border border-b-[0.5px] px-5 py-4">
          <DialogTitle className="text-sm font-normal">创建声音</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleCreateVoice} className="contents">
            <DialogBody className="p-0">
              <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
                  <FormInput
                    name="name"
                    placeholder="请输入"
                    label="声音名称"
                  control={form.control}
                />
              </div>
            </DialogBody>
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

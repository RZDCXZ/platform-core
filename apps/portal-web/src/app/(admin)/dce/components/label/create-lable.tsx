"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { makeErrorSequence } from "@/lib/error";

import { createLabelAction } from "./action";
import { createLabelSchema, type CreateLabelSchemaType } from "./schema";

interface CreateLabelModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CreateLabelModal({
  open,
  onOpenChange,
  onSuccess,
}: CreateLabelModalProps) {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const createForm = useForm<CreateLabelSchemaType>({
    resolver: zodResolver(createLabelSchema),
    defaultValues: {
      name: "",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
    watch,
  } = createForm;

  const setErrors = makeErrorSequence(setErrorCreate);

  // Watch the name field to enable/disable submit button
  const nameValue = watch("name");
  const isSubmitDisabled = !nameValue?.trim() || isLoading;

  const handleCreateLabel = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    try {
      const response = await callActionWithIntercept(
        () =>
          createLabelAction({
            name: data.name.trim(),
            color: "#8c8c8c",
          }),
        { toast: toaster },
      );

      if (!response) return;

      if (response.success) {
        toaster.success("标签创建成功");
        resetCreate();
        onOpenChange(false);
        onSuccess?.();
      } else if (response.errors) {
        setErrors(response.errors);
      } else {
        toaster.error(response.message || "标签创建失败");
      }
    } catch {
      toaster.error("创建失败，请重试");
    } finally {
      setIsLoading(false);
    }
  });

  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isSubmitDisabled) {
      e.preventDefault();
      handleCreateLabel();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card w-[434px] gap-0 p-0">
        <DialogTitle className="sr-only">创建Label</DialogTitle>
        <Form {...createForm}>
          <form onSubmit={handleCreateLabel}>
            <div className="flex flex-col gap-6 p-5">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <FormInput
                    label="Label名"
                    name="name"
                    control={createForm.control}
                    placeholder="请输入"
                    classNames={{
                      input: "w-full h-8!",
                      wrapper: "w-full",
                    }}
                    onKeyDown={handleKeyDown}
                  />
                </div>
                <Button
                  color="primary"
                  disabled={isSubmitDisabled}
                  size="sm"
                  type="submit"
                  className="mt-7.5 h-8 w-[60px] shrink-0 gap-1.5 rounded-lg text-xs leading-[18px]"
                >
                  {isLoading ? (
                    <Loader2 size={16} className="size-4 animate-spin" />
                  ) : (
                    <Check size={16} className="size-4" />
                  )}
                  确定
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

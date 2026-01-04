"use client";

import { Loader2, Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { updateDigitalContentDraftAction } from "@/app/(admin)/dca/action";
import { useDca } from "@/app/(admin)/dca/context";
import { FormTextarea } from "@/components/forms/textarea";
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

export function DcaUpdateAnnotation() {
  const toaster = useToast();
  const { editingDraft, setEditingDraft } = useDca();
  const [isLoading, setIsLoading] = useState(false);

  const editForm = useForm<{ annotation: string }>({
    defaultValues: {
      annotation: "",
    },
  });

  const { handleSubmit: handleSubmitEdit, reset } = editForm;

  // Reset form when editingDraft changes
  useEffect(() => {
    if (editingDraft) {
      reset({ annotation: editingDraft.annotation || "" });
    }
  }, [editingDraft, reset]);

  const handleEditAnnotation = handleSubmitEdit(async (data) => {
    if (!editingDraft) return;
    setIsLoading(true);
    try {
      await updateDigitalContentDraftAction(editingDraft.id, {
        annotation: data.annotation,
      });
      toaster.success("备注已成功更新");
      setEditingDraft(null);
    } catch (error) {
      toaster.error("更新备注失败");
    } finally {
      setIsLoading(false);
    }
  });

  return (
    <Dialog
      open={!!editingDraft}
      onOpenChange={(open) => {
        if (!open) {
          setEditingDraft(null);
        }
      }}
    >
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">备注</DialogTitle>
        </DialogHeader>
        <Form {...editForm}>
          <form onSubmit={handleEditAnnotation}>
            <DialogBody className="p-0">
              <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
                <FormTextarea
                  className="placeholder:text-foreground/40! focus-visible:border-ring-0 focus-visible:ring-0"
                  name="annotation"
                  control={editForm.control}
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

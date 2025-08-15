"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { assignDraftsToDigitalContentBatchAction } from "@/app/(admin)/dca/action";
import { useDca } from "@/app/(admin)/dca/context";
import { FormInput } from "@/components/forms/input";
import { FormNumberInput } from "@/components/forms/number-input";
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
import { type ListDigitalContentDraftQuery } from "@/features/digital-content-draft";
import { useToast } from "@/hooks/use-toast";

const assignmentFormSchema = z.object({
  email: z.string().min(1, "请输入邮箱地址").email("邮箱地址格式不正确"),
  count: z.preprocess(
    (val) => (val === "" ? undefined : val),
    z.number({ required_error: "请输入分配数量" }).min(1, "请输入数量"),
  ),
});

type AssignmentFormData = z.infer<typeof assignmentFormSchema>;

export function BatchAssignDialog() {
  const router = useRouter();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const {
    batchAssignDialogOpen,
    setBatchAssignDialogOpen,
    filterForm,
    assignTo,
    total,
  } = useDca();

  const batchAssignForm = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentFormSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      count: undefined,
    },
  });

  const {
    handleSubmit: handleSubmitBatchAssign,
    reset: resetBatchAssignForm,
    setError,
  } = batchAssignForm;

  const handleBatchAssign = handleSubmitBatchAssign(async (data) => {
    const filterValues = Object.fromEntries(
      Object.entries(filterForm.getValues()).filter(
        ([, value]) =>
          !(typeof value === "string" && value.trim() === "") &&
          !(Array.isArray(value) && value.length === 0),
      ),
    );
    const query: ListDigitalContentDraftQuery = {
      ...filterValues,
      assignTo,
    };
    setIsLoading(true);
    try {
      const { success, message, errors } =
        await assignDraftsToDigitalContentBatchAction({
          email: data.email,
          count: data.count,
          query,
        });
      if (success) {
        toaster.success("批量分配成功");
        setBatchAssignDialogOpen(false);
        resetBatchAssignForm();
        router.refresh();
      } else if (errors?.email) {
        setError("email", { message: errors.email });
      } else if (errors?.count) {
        setError("count", { message: errors.count });
      } else {
        throw new Error(message ?? "分配失败");
      }
    } catch (error) {
      toaster.error("批量分配失败");
    } finally {
      setIsLoading(false);
    }
  });

  useEffect(() => {
    if (!batchAssignDialogOpen) {
      resetBatchAssignForm();
    }
  }, [batchAssignDialogOpen, resetBatchAssignForm]);

  return (
    <Dialog
      open={batchAssignDialogOpen}
      onOpenChange={setBatchAssignDialogOpen}
    >
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">批量分配</DialogTitle>
        </DialogHeader>
        <Form {...batchAssignForm}>
          <form onSubmit={handleBatchAssign} className="contents" >
            <DialogBody className="p-0">
              <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
                <div className="text-sm">
                  将当前筛选条件下的任务 (共{total}项) 分配给:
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

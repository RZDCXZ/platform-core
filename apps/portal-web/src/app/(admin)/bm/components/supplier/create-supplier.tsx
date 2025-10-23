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
import { makeErrorSequence } from "@/lib/error";

import { createSupplierAction } from "./action";
import { createSupplierSchema, type CreateSupplierSchemaType } from "./schema";
import { useSupplier } from "./use-supplier";

export function CreateSupplierModal() {
  const { showCreateModal, setShowCreateModal, refresh } = useSupplier();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const createForm = useForm<CreateSupplierSchemaType>({
    resolver: zodResolver(createSupplierSchema),
    defaultValues: {
      name: "",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

  const setErrors = makeErrorSequence(setErrorCreate);

  const handleCreateSupplier = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    try {
      const response = await createSupplierAction(
        {
          name: data.name.trim(),
        },
        false, // 不revalidatePath，避免新增后弹窗消失，关闭弹窗的时候才刷新数据
      );
      if (response.success) {
        toaster.success("供应商创建成功");
        resetCreate();
        setShowCreateModal(false);
        void refresh();
      } else if (response.errors) {
        setErrors(response.errors);
      } else {
        toaster.error(response.message || "供应商创建失败");
      }
    } catch {
      toaster.error("创建失败，请重试");
    } finally {
      setIsLoading(false);
    }
  });

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent className="bg-card w-[434px] gap-0 p-0">
        <DialogTitle className="sr-only">创建供应商</DialogTitle>
        <Form {...createForm}>
          <form onSubmit={handleCreateSupplier}>
            <div className="flex flex-col gap-6 p-5">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <FormInput
                    label="供应商名"
                    name="name"
                    control={createForm.control}
                    placeholder="请输入"
                    classNames={{
                      input: "w-full h-8!",
                      wrapper: "w-full",
                    }}
                  />
                </div>
                <Button
                  color="primary"
                  disabled={isLoading}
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

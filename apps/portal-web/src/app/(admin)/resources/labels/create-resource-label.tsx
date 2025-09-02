"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Check, X } from "lucide-react";
import React, { useState } from "react";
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

import { createResourceLabelAction } from "./action";
import { createResourceLabelSchema, CreateResourceLabelSchemaType } from "./schema";
import { useResourceLabel } from "./use-resource-label";

export function CreateResourceLabel() {
  const {
    showCreateModal,
    setShowCreateModal,
    partnerId
  } = useResourceLabel();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const toaster = useToast();
  const createForm = useForm<CreateResourceLabelSchemaType>({
    resolver: zodResolver(createResourceLabelSchema),
    defaultValues: {
      name: "",
      key: "",
      description: "",
      color: "#8c8c8c",
      partnerId: partnerId || "",
    },
  });
  const {
    handleSubmit: handleSubmitCreate,
    setError: setErrorCreate,
    reset: resetCreate,
  } = createForm;
  const handleCreateLabel = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        ...(data.color ? {} : { color: undefined }),
        ...(data.key ? {} : { key: undefined }),
      };
      const response = await createResourceLabelAction(submitData);
      if (response.success && response.data) {
        toaster.success("标签创建成功");
        resetCreate();
        setShowCreateModal(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setErrorCreate(key as keyof CreateResourceLabelSchemaType, {
            message: value,
          });
        });
      } else {
        toaster.error(response.message || "标签创建失败");
      }
    } catch {
      toaster.error("标签创建失败");
    } finally {
      setIsLoading(false);
    }
  });
  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">新建标签</DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateLabel} className="contents">
            <DialogBody>
              <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
                <FormInput
                  control={createForm.control}
                  name="name"
                  placeholder="请输入"
                  label="标签名"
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

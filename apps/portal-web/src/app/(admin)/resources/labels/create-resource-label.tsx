"use client";

import { Loader2, Check, X } from "lucide-react";
import React from "react";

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

import { useResourceLabel } from "./use-resource-label";

export function CreateResourceLabel() {
  const {
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateLabel,
    isLoading,
  } = useResourceLabel();

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">新建标签</DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateLabel}>
            <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
              <FormInput
                control={createForm.control}
                name="name"
                placeholder="请输入"
                label="标签名"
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

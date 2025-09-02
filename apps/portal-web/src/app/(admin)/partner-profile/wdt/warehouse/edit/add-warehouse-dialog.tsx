"use client";

import { Check, Loader2, X } from "lucide-react";

import { updateWarehouseById } from "@/app/(admin)/partner-profile/user-mgt/action";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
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

import { useEditPortalWarehouseList } from "./use-edit-warehouse";

export function AddWarehouseDialog() {
  const toaster = useToast();
  const {
    isLoading,
    setIsLoading,
    handleSubmit,
    warehouseList,
    id,
    form,
    showCreateModal,
    setShowCreateModal,
    reset,
    setErrors,
  } = useEditPortalWarehouseList();

  const handleCreateWarehouse = handleSubmit(async (data) => {
    setIsLoading(true);
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        warehouse: [...warehouseList, { ...data }],
      },
    };
    const response = await updateWarehouseById(id, transformedData);
    if (response.success) {
      toaster.success("仓库管理列表创建成功");
      setShowCreateModal(false);
      reset();
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "仓库管理列表创建失败");
    }
    setIsLoading(false);
  });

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
          <DialogTitle className="text-sm font-normal">新增仓库</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleCreateWarehouse} className="contents">
            <DialogBody className="p-0">
              <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
                <FormInput
                  control={form.control}
                  name="name"
                  placeholder="仓库名"
                  label="仓库名"
                />
                <FormCombobox
                  control={form.control}
                  name="type"
                  options={[
                    { label: "普通仓", value: "NORMAL" },
                    { label: "售后仓", value: "AFTER_SALE" },
                  ]}
                  placeholder="仓库属性"
                  label="仓库属性"
                  allowClear
                  placeholderClassName="text-sm"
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

"use client";

import { Check, Loader2, X } from "lucide-react";

import { updateStoreById } from "@/app/(admin)/partner-profile/user-mgt/action";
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

import { useEditPortalStoreList } from "./use-edit-store";

export function AddStoreDialog() {
  const toaster = useToast();
  const {
    isLoading,
    form,
    resellers,
    showCreateModal,
    setShowCreateModal,
    handleSubmit,
    setErrors,
    setIsLoading,
    reset,
    storeList,
    id,
  } = useEditPortalStoreList();

  const handleCreateStore = handleSubmit(async (data) => {
    setIsLoading(true);
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        store: [...storeList, { ...data }],
      },
    };
    const response = await updateStoreById(id, transformedData);
    if (response.success) {
      toaster.success("店铺管理列表创建成功");
      setShowCreateModal(false);
      reset();
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "店铺管理列表创建失败");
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
          <DialogTitle className="text-sm font-normal">新增店铺</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleCreateStore} className="contents">
            <DialogBody className="p-0">
              <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
                <FormInput
                  label="店铺名"
                  placeholder="店铺名"
                  control={form.control}
                  name="name"
                />
                <FormCombobox
                  control={form.control}
                  name="reseller"
                  options={resellers}
                  placeholder="经销商"
                  label="经销商"
                  allowClear
                  searchAble
                  classNames="text-sm"
                  placeholderClassName="text-sm"
                />
                <FormCombobox
                  control={form.control}
                  name="outboundType"
                  options={[
                    { label: "零售", value: "RETAIL" },
                    { label: "批发", value: "WHOLESALE" },
                  ]}
                  placeholder="销售类型"
                  label="销售类型"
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

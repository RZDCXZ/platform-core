"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, X } from "lucide-react";
import {useState} from "react";
import { useForm } from "react-hook-form";

import { updateWarehouseById } from "@/app/(admin)/stock/wdt/warehouse/action";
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
import { makeErrorSequence } from "@/lib/error";

import { wdtWarehouseSchema, WdtWarehouseSchemaType } from "./schema";
import { useWdtWarehouse } from "./use-warehouse";

export function CreateWarehouseDialog() {
  const {
    warehouseList,
    id,
    showCreateModal,
    setShowCreateModal,
  } = useWdtWarehouse();

  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<WdtWarehouseSchemaType>({
    resolver: zodResolver(wdtWarehouseSchema),
    defaultValues: {
      type: "",
      name: "",
    },
  });

  const {
    handleSubmit,
    setError,
  } = form;

  const handleCreateWarehouse = handleSubmit(async (data) => {
    setIsLoading(true);
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        warehouse: [...warehouseList, { ...data }],
      },
    };
    const response = await updateWarehouseById(id, transformedData);
    if (response.success) {
      toaster.success("仓库创建成功");
      setShowCreateModal(false);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "仓库创建失败");
    }
    form.reset();
    setIsLoading(false);
  });

 const setErrors = makeErrorSequence(setError);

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
          <DialogTitle className="text-sm font-normal">新建仓库</DialogTitle>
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

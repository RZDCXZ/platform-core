"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { convertDateToBatch } from "@/lib/date";

import { createProductionPlan } from "./action";
import { DialogDescriptionStep } from "./dialog-description-step";
import { DialogFormStep } from "./dialog-form-step";
import { createProductionSchema, CreateProductionSchemaType } from "./schema";
import { useProduction } from "./use-production";

interface CreateProductionDialogProps {
  open: boolean;
}

export function CreateProductionDialog({ open }: CreateProductionDialogProps) {
  const [step, setStep] = useState<"form" | "confirm">("form");

  const {
    mfrOptions,
    sellerOptions,
    seriesOptions,
    productOptions,
    products,
    setCreateDialogOpen,
  } = useProduction();

  const toaster = useToast();
  const createForm = useForm<CreateProductionSchemaType>({
    resolver: zodResolver(createProductionSchema),
    defaultValues: {
      mfrId: "",
      sellerId: "",
      seriesId: "",
      productId: "",
      selectedDate: undefined,
      quantity: "",
    },
  });

  const { watch: watchCreate, reset: resetCreate } = createForm;
  const watchedCreateValues = watchCreate();

  const handleCreateDialogClose = () => {
    resetCreate();
    setCreateDialogOpen(false);
  };

  const handleCreateProductionPlan = async (
    data: CreateProductionSchemaType,
  ) => {
    try {
      const mfrWeek = convertDateToBatch(data.selectedDate);
      const selectedProduct = products.find(
        (product) => product.id === data.productId,
      );

      const { success, message } = await createProductionPlan({
        mfrId: data.mfrId,
        sellerId: data.sellerId,
        seriesId: data.seriesId,
        sku: selectedProduct?.sku ?? "",
        mfrWeek,
        quantity: Number(data.quantity),
        guaranteeDays: selectedProduct?.guaranteeDays ?? 0,
        type: "PRODUCTION",
      });

      if (success) {
        toaster.success("创建生产计划成功");
        handleCreateDialogClose();
      } else {
        toaster.error(message || "创建生产计划失败");
      }
    } catch (error) {
      console.error("创建生产计划失败:", error);
      toaster.error("创建生产计划失败");
    }
  };

  const handleClose = () => {
    setStep("form");
    handleCreateDialogClose();
  };

  const handleNext = createForm.handleSubmit(() => {
    setStep("confirm");
  });

  const handleConfirm = async () => {
    const formData = createForm.getValues();
    await handleCreateProductionPlan(formData);
    setStep("form");
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="p-0! w-[460px]">
        <DialogHeader className="border-border border-b px-5 py-4">
          <DialogTitle className="text-sm font-normal">
            创建生产计划
          </DialogTitle>
        </DialogHeader>
        {step === "form" ? (
          <DialogFormStep
            form={createForm}
            mfrOptions={mfrOptions}
            sellerOptions={sellerOptions}
            seriesOptions={seriesOptions}
            productOptions={productOptions}
            onNext={handleNext}
            onCancel={handleClose}
          />
        ) : (
          <DialogDescriptionStep
            formValues={watchedCreateValues}
            mfrOptions={mfrOptions}
            sellerOptions={sellerOptions}
            seriesOptions={seriesOptions}
            productOptions={productOptions}
            onConfirm={handleConfirm}
            onBack={() => setStep("form")}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { DialogDescriptionStep } from "./dialog-description-step";
import { DialogFormStep } from "./dialog-form-step";
import { useProduction } from "./use-production";

interface CreateProductionDialogProps {
  open: boolean;
}

export function CreateProductionDialog({ open }: CreateProductionDialogProps) {
  const [step, setStep] = useState<"form" | "confirm">("form");

  const {
    createForm,
    watchedCreateValues,
    handleCreateDialogClose,
    handleCreateProductionPlan,
    mfrOptions,
    sellerOptions,
    seriesOptions,
    productOptions,
  } = useProduction();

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

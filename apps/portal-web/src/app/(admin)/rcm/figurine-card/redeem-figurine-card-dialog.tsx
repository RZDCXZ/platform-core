"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { redeemFigurineCardAction } from "./action";
import {
  redeemFigurineCardSchema,
  RedeemFigurineCardSchemaType,
} from "./schema";
import { useFigurineCard } from "./use-figurine-card";

export function RedeemFigurineCardDialog() {
  const { showRedeemDialog, figurineCard, hideFigurineCardRedeem } =
    useFigurineCard();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: redeemFigurineCardSchema,
    defaultValues: {
      uId: "",
    },
    async onSubmit(
      data: RedeemFigurineCardSchemaType,
      { toast, close, setError },
    ) {
      if (!figurineCard) {
        toast.error("未选择F卡");
        return;
      }

      try {
        const response = await redeemFigurineCardAction({
          path: {
            searchCriteria: figurineCard.id,
          },
          body: {
            uId: data.uId,
          },
        });
        if (response.success) {
          toast.success("F卡兑换成功");
          close();
          hideFigurineCardRedeem();
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof RedeemFigurineCardSchemaType, {
              message: value,
            });
          });
        } else {
          toast.error(response.message || "兑换失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      hideFigurineCardRedeem();
    }
  };

  return (
    <FormDialog
      title="兑换F卡"
      open={showRedeemDialog}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="uId"
        label="兑换用户ID"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
    </FormDialog>
  );
}

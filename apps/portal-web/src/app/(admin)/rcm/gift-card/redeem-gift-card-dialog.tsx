"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { redeemGiftCardAction } from "./action";
import { redeemGiftCardSchema, RedeemGiftCardSchemaType } from "./schema";
import { useGiftCard } from "./use-gift-card";

export function RedeemGiftCardDialog() {
  const { showRedeemDialog, giftCard, hideGiftCardRedeem } = useGiftCard();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: redeemGiftCardSchema,
    defaultValues: {
      uid: "",
    },
    async onSubmit(
      data: RedeemGiftCardSchemaType,
      { toast, close, setError },
    ) {
      if (!giftCard) {
        toast.error("未选择通用礼品卡");
        return;
      }

      try {
        const response = await redeemGiftCardAction({
          uid: data.uid,
          code: giftCard.code,
        });
        if (response.success) {
          toast.success("通用礼品卡兑换成功");
          close();
          hideGiftCardRedeem();
        } else if (response.errors) {
          const { uid, ...otherErrors } = response.errors;

          if (uid) {
            setError("uid", {
              message: uid,
            });
          }

          Object.values(otherErrors).forEach((message) => {
            toast.error(message);
          });
        } else {
          toast.error(response.message || "兑换失败");
        }
      } catch {
        toast.error("网络错误，请重试");
      }
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      hideGiftCardRedeem();
    }
  };

  return (
    <FormDialog
      title="兑换通用礼品卡"
      open={showRedeemDialog}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="uid"
        label="兑换用户ID"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
    </FormDialog>
  );
}

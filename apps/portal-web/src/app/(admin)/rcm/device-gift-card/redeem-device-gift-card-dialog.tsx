"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { redeemDeviceGiftCardAction } from "./action";
import {
  redeemDeviceGiftCardSchema,
  RedeemDeviceGiftCardSchemaType,
} from "./schema";
import { useDeviceGiftCard } from "./use-device-gift-card";

export function RedeemDeviceGiftCardDialog() {
  const { showRedeemDialog, deviceGiftCard, hideDeviceGiftCardRedeem } =
    useDeviceGiftCard();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: redeemDeviceGiftCardSchema,
    defaultValues: {
      uid: "",
    },
    async onSubmit(
      data: RedeemDeviceGiftCardSchemaType,
      { toast, close, setError },
    ) {
      if (!deviceGiftCard) {
        toast.error("未选择设备礼品卡");
        return;
      }

      try {
        const response = await redeemDeviceGiftCardAction({
          uid: data.uid,
          code: deviceGiftCard.code,
        });
        if (response.success) {
          toast.success("设备礼品卡兑换成功");
          close();
          hideDeviceGiftCardRedeem();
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
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      hideDeviceGiftCardRedeem();
    }
  };

  return (
    <FormDialog
      title="兑换设备礼品卡"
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

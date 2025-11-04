import { isMongoId } from "class-validator";
import { z } from "zod";

export const editDeviceGiftCardSchema = z.object({
  code: z.string().optional(),
  name: z.string().optional(),
  expireAt: z.date().nullable().optional(),
  tags: z.array(z.string()).optional(),
});

export type EditDeviceGiftCardSchemaType = z.infer<
  typeof editDeviceGiftCardSchema
>;

export const redeemDeviceGiftCardSchema = z.object({
  uid: z
    .string()
    .min(1, "请输入兑换用户ID")
    .refine((val) => isMongoId(val), {
      message: "请输入有效的用户ID",
    }),
});

export type RedeemDeviceGiftCardSchemaType = z.infer<
  typeof redeemDeviceGiftCardSchema
>;

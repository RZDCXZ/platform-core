import { isMongoId } from "class-validator";
import { z } from "zod";

export const createDeviceGiftCardSchema = z.object({
  code: z
    .string()
    .min(1, "请输入code")
    .regex(
      /^[3-9A-Y]{12}$/,
      '请输入"3456789ABCDEFGHJKMNPQRSTUVWXY"范围内的12位组合',
    ),
  campaignId: z.string().min(1, "请选择促销"),
  tags: z.array(z.string()).optional(),
});

export type CreateDeviceGiftCardSchemaType = z.infer<
  typeof createDeviceGiftCardSchema
>;

export const editDeviceGiftCardSchema = z.object({
  code: z
    .string()
    .min(1, "请输入code")
    .regex(
      /^DGC[3-9A-Y]{12}$/,
      '请输入"DGC"开头，"3456789ABCDEFGHJKMNPQRSTUVWXY"范围内的12位组合',
    ),
  campaignId: z.string().min(1, "请选择促销"),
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

export const searchDeviceGiftCardSchema = z.object({
  code: z
    .string()
    .optional()
    .refine((val) => !val || /^DGC[3-9A-Y]{12}$/.test(val), {
      message: "请输入有效的 Code",
    }),
  campaignId: z.string().optional(),
  useAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  expireAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  tags: z.array(z.string()).optional(),
  sn: z
    .string()
    .optional()
    .refine(
      (val) => !val || (/^[0-9A-Z]{16}$/.test(val) && !val.includes("=")),
      {
        message: "请输入有效的 SN",
      },
    ),
});
export type SearchDeviceGiftCardSchemaType = z.infer<
  typeof searchDeviceGiftCardSchema
>;

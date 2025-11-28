import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchGiftCardSchema = z.object({
  code: z
    .string()
    .optional()
    .refine((val) => !val || /^GIC[3-9A-Y]{12}$/.test(val), {
      message: "请输入有效的 Code",
    }),
  generalCampaignId: z.string().optional(),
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
  week: z.string().optional(),
  deviceSellerId: z.array(z.string()).optional(),
  deviceMfrId: z.array(z.string()).optional(),
});
export type SearchGiftCardSchemaType = z.infer<typeof searchGiftCardSchema>;

export const editGiftCardSchema = z.object({
  code: z
    .string()
    .min(1, "请输入code")
    .regex(
      /^GIC[3-9A-Y]{12}$/,
      '请输入"GIC"开头，"3456789ABCDEFGHJKMNPQRSTUVWXY"范围内的12位组合',
    ),
  generalCampaignId: z.string().optional(),
  expireAt: z.date().nullable().optional(),
  tags: z.array(z.string()).optional(),
  deviceSellerId: z.string().optional(),
  deviceMfrId: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type EditGiftCardSchemaType = z.infer<typeof editGiftCardSchema>;

export const createGiftCardSchema = z.object({
  generalCampaignId: z.string().min(1, "请选择促销"),

  code: z
    .string()
    .min(1, "请输入code")
    .regex(
      /^[3456789ABCDEFGHJKMNPQRSTUVWXY]{12}$/,
      '请输入"3456789ABCDEFGHJKMNPQRSTUVWXY"范围内的12位组合,不可重复',
    ),

  tags: z.array(z.string()).optional(),

  year: z
    .number({ required_error: "请输入年份" })
    .int("年份必须是整数")
    .min(2025, "年份必须介于2025到2040之间")
    .max(2040, "年份必须介于2025到2040之间"),

  week: z
    .number({ required_error: "请输入周数" })
    .int("周数必须是整数")
    .min(1, "周数必须介于1到52之间")
    .max(52, "周数必须介于1到52之间"),

  deviceSellerId: z.string().min(1, "请选择销售渠道"),
  deviceMfrId: z.string().min(1, "请选择制造商"),
  isActive: z.boolean().default(true),
});

export type CreateGiftCardSchemaType = z.infer<typeof createGiftCardSchema>;

export const redeemGiftCardSchema = z.object({
  uid: z
    .string()
    .min(1, "请输入兑换用户ID")
    .refine((val) => isMongoId(val), {
      message: "请输入有效的用户ID",
    }),
});

export type RedeemGiftCardSchemaType = z.infer<typeof redeemGiftCardSchema>;

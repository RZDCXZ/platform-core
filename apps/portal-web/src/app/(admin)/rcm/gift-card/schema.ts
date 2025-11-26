import { z } from "zod";

export const searchGiftCardSchema = z.object({
  code: z
    .string()
    .optional()
    .refine((val) => !val || /^DGC[3-9A-Y]{12}$/.test(val), {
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
      /^DGC[3-9A-Y]{12}$/,
      '请输入"DGC"开头，"3456789ABCDEFGHJKMNPQRSTUVWXY"范围内的12位组合',
    ),
  generalCampaignId: z.string().optional(),
  expireAt: z.date().nullable().optional(),
  tags: z.array(z.string()).optional(),
  deviceSellerId: z.string().optional(),
  deviceMfrId: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type EditGiftCardSchemaType = z.infer<typeof editGiftCardSchema>;

import { z } from "zod";

export const searchGicGenRecordSchema = z.object({
  generalCampaignId: z.string().optional(),
  week: z.string().optional(),
  deviceSellerId: z.string().optional(),
  deviceMfrId: z.string().optional(),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchGicGenRecordSchemaType = z.infer<
  typeof searchGicGenRecordSchema
>;

export const createGicGenRecordSchema = z.object({
  generalCampaignId: z.string().min(1, "请选择促销"),
  quantity: z
    .number({
      required_error: "请输入数量",
      invalid_type_error: "数量必须是数字",
    })
    .min(1, "数量必须大于 0"),
  tags: z.array(z.string()).optional(),
  year: z
    .number({ required_error: "请输入年份" })
    .int("年份必须是整数")
    .min(2025, "年份必须介于2025到2040之间")
    .max(2040, "年份必须介于2025到2040之间"),

  week: z
    .number({ required_error: "请输入周数" })
    .int("周数必须是整数")
    .min(1, "周数必须介于1到53之间")
    .max(53, "周数必须介于1到53之间"),
  deviceSellerId: z.string().min(1, "请选择销售渠道"),
  deviceMfrId: z.string().min(1, "请选择制造商"),
});

export type CreateGicGenRecordSchemaType = z.infer<
  typeof createGicGenRecordSchema
>;

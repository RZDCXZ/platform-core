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
  batchDate: z.date({
    required_error: "请选择批次日期",
    invalid_type_error: "请选择有效的日期",
  }),
  deviceSellerId: z.string().min(1, "请选择销售渠道"),
  deviceMfrId: z.string().min(1, "请选择制造商"),
});

export type CreateGicGenRecordSchemaType = z.infer<
  typeof createGicGenRecordSchema
>;

import { z } from "zod";

export const searchGeneralCampaignSchema = z.object({
  name: z.string().optional(),
  planId: z.string().optional(),
  gtmLabels: z.array(z.string()).optional(),
});

export type SearchGeneralCampaignSchemaType = z.infer<
  typeof searchGeneralCampaignSchema
>;

export const editGeneralCampaignSchema = z.object({
  name: z.string().trim().min(1, { message: "促销名不能为空" }),
  gtmLabels: z.array(z.string()).optional(),
  planId: z.string().min(1, { message: "请选择套餐" }),
  quantity: z.coerce
    .number({
      required_error: "请输入数量",
      invalid_type_error: "请输入有效数字",
    })
    .min(1, "数量必须大于 0"),
  expireAt: z.date({ message: "请选择兑换截止日期" }),
});

export type EditGeneralCampaignSchemaType = z.infer<
  typeof editGeneralCampaignSchema
>;

export const createGeneralCampaignSchema = z.object({
  name: z.string().trim().min(1, { message: "促销名不能为空" }),
  planId: z.string().min(1, { message: "请选择套餐" }),
  quantity: z.coerce
    .number({
      required_error: "请输入数量",
      invalid_type_error: "请输入有效数字",
    })
    .min(1, "数量必须大于 0"),
  expireAt: z.date({ message: "请选择兑换截止日期" }),
});

export type CreateGeneralCampaignSchemaType = z.infer<
  typeof createGeneralCampaignSchema
>;

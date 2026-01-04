import { z } from "zod";

import {
  planChannelItemSchema,
  validateDuplicateChannels,
} from "./components/schema";

// 价格校验函数
const validatePrice = (val: string): boolean => {
  const trimmedVal = val.trim();
  if (!/^[\d.]+$/.test(trimmedVal)) {
    return false;
  }
  const dotCount = (trimmedVal.match(/\./g) || []).length;
  if (dotCount > 1) {
    return false;
  }
  const priceRegex = /^\d+(\.\d{1,2})?$/;
  if (!priceRegex.test(trimmedVal)) {
    return false;
  }
  const num = Number(trimmedVal);
  return !isNaN(num) && num > 0;
};

// 可选价格 schema（允许空字符串）
const priceSchema = z.string().refine(
  (val) => {
    if (!val || val.trim() === "") return true;
    return validatePrice(val);
  },
  { message: "请输入价格，最多精确到分" },
);
// 编辑套餐 schema
export const editPlanSchema = z.object({
  name: z.string().trim().min(1, { message: "套餐名不能为空" }),
  type: z.enum(["ONE_TIME", "SUBSCRIPTION"], { message: "请选择属性" }),
  period: z.enum(["MONTH", "QUARTER", "YEAR"], { message: "请选择时长" }),
  originalPrice: priceSchema.optional(),
  discountPrice: z
    .string()
    .min(1, { message: "优惠价不能为空" })
    .refine(validatePrice, { message: "请输入价格，最多精确到分" }),
  firsttimePrice: priceSchema.optional(),
  enableFirsttimePrice: z.boolean().optional(),
});

export type EditPlanSchemaType = z.infer<typeof editPlanSchema>;

// 搜索套餐 schema
export const searchPlanSchema = z.object({
  name_like: z.string().optional(),
  channels: z.string().optional(),
  type: z.string().optional(),
  period: z.string().optional(),
});

export type SearchPlanSchemaType = z.infer<typeof searchPlanSchema>;

// 创建套餐基础类型
const baseCreatePlanSchemaType = z.object({
  name: z.string().trim().min(1, { message: "套餐名不能为空" }),
  channelItems: z
    .array(planChannelItemSchema)
    .min(1, { message: "至少填写一个支付渠道" }),
  type: z.enum(["ONE_TIME", "SUBSCRIPTION"], { message: "请选择属性" }),
  period: z.enum(["MONTH", "QUARTER", "YEAR"], { message: "请选择时长" }),
  discountPrice: z
    .string()
    .min(1, { message: "优惠价不能为空" })
    .refine(validatePrice, { message: "请输入价格，最多精确到分" }),
});

// 创建套餐 schema
export const createPlanSchema = baseCreatePlanSchemaType.superRefine(
  (data, ctx) => {
    // 检查是否有重复的支付渠道
    validateDuplicateChannels(data.channelItems, ctx);
  },
);

export type CreatePlanSchemaType = z.infer<typeof baseCreatePlanSchemaType>;

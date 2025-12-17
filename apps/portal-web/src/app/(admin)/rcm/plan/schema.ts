import { z } from "zod";

export const editPlanSchema = z.object({
  name: z.string().trim().min(1, { message: "套餐名不能为空" }),
  type: z.enum(["ONE_TIME", "SUBSCRIPTION"], { message: "请选择属性" }),
  period: z.enum(["MONTH", "QUARTER", "YEAR"], { message: "请选择时长" }),
  originalPrice: z.string().optional(),
  discountPrice: z.string().min(1, { message: "优惠价不能为空" }),
  firsttimePrice: z.string().optional(),
  enableFirsttimePrice: z.boolean().optional(),
});

export type EditPlanSchemaType = z.infer<typeof editPlanSchema>;

export const searchPlanSchema = z.object({});

export type SearchPlanSchemaType = z.infer<typeof searchPlanSchema>;

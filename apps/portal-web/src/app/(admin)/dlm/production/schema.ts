import { z } from "zod";

export const searchProductionSchema = z.object({
  mfrId: z.string().optional(),
  sellerId: z.string().optional(),
  seriesId: z.string().optional(),
  sku: z.string().optional(),
  title: z.string().optional(),
});

export type SearchProductionSchemaType = z.infer<typeof searchProductionSchema>;

export const createProductionSchema = z.object({
  mfrId: z.string().min(1, "请选择制造商"),
  sellerId: z.string().min(1, "请选择销售渠道"),
  seriesId: z.string().min(1, "请选择设备系列"),
  productId: z.string().min(1, "请选择产品"),
  selectedDate: z.date({ message: "请选择日期" }),
  quantity: z.string().min(1, "生产数量必须大于0"),
});

export type CreateProductionSchemaType = z.infer<typeof createProductionSchema>;

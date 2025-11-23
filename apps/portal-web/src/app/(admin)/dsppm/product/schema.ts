import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchProductSchema = z.object({
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  name: z.string().optional(),
  model: z.string().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
});

export const createProductSchema = z.object({
  name: z.string().min(1, "产品名称不能为空"),
  sku: z.string().min(1, "SKU不能为空"),
  guaranteeDays: z.number().int().min(0, "请输入非负整数").optional(),
});

export const editProductSchema = z.object({
  name: z.string().min(1, "名称不能为空"),
  sku: z.string().min(1, "SKU不能为空"),
  model: z.string().optional(),
  barcode: z.string().optional(),
  picture: z.string().optional(),
  themeCssColor: z.string().optional(),
  capabilities: z.array(z.string()).optional(),
  guaranteeDays: z.number().int().min(0, "请输入非负整数").optional(),
});

export type CreateProductSchemaType = z.infer<typeof createProductSchema>;

export type SearchProductSchemaType = z.infer<typeof searchProductSchema>;

export type EditProductSchemaType = z.infer<typeof editProductSchema>;

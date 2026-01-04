import { isMongoId } from "class-validator";
import { z } from "zod";

// 搜索表单 Schema
export const searchDeviceSellerSchema = z.object({
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  sellerName_like: z.string().optional(),
  sellerNo: z
    .string()
    .optional()
    .refine((val) => !val || /^\d+$/.test(val), {
      message: "请输入有效的数字",
    }),
});

// 创建 Schema
export const createDeviceSellerSchema = z.object({
  sellerName: z.string().min(1, "销售渠道名称不能为空"),
});

// 编辑 Schema（行内编辑）
export const editDeviceSellerSchema = z.object({
  sellerName: z.string().min(1, "销售渠道名称不能为空"),
  licenseType: z.array(z.literal("MIIT")).optional(),
});

export type SearchDeviceSellerSchemaType = z.infer<
  typeof searchDeviceSellerSchema
>;
export type CreateDeviceSellerSchemaType = z.infer<
  typeof createDeviceSellerSchema
>;
export type EditDeviceSellerSchemaType = z.infer<typeof editDeviceSellerSchema>;

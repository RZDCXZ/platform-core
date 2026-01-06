import { z } from "zod";

import { materialTypeOptions } from "@/features/material/dto";
import { MaterialType } from "@/features/material/type";

// 物料搜索
export const materialSearchSchema = z.object({
  name_like: z.string(),
  code: z.string(),
  type: z.string(),
  supplierId: z.string(),
});

export type MaterialSearchSchemaType = z.infer<typeof materialSearchSchema>;

// 物料编辑
export const editMaterialSchema = z.object({
  name: z.string().min(1, "物料名称不能为空"),
  picture: z.string().optional(),
  description: z.string().optional(),
  remark: z.string().optional(),
  bom: z.array(z.string()).optional(),
  texture: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  supplierIds: z.array(z.string()).optional(),
});

export type EditMaterialSchemaType = z.infer<typeof editMaterialSchema>;

// 资源编辑
export const editMaterialResourceSchema = z.object({
  url: z.string().optional(),
});

export type EditMaterialResourceSchemaType = z.infer<
  typeof editMaterialResourceSchema
>;

// 子物料编辑
export const editMaterialBomSchema = z.object({
  bom: z.array(z.string()).optional(),
});
export type EditMaterialBomSchemaType = z.infer<typeof editMaterialBomSchema>;

// 创建物料
const materialTypeEnum = materialTypeOptions.map((option) => option.value) as [
  MaterialType,
  ...MaterialType[],
];
export const createMaterialSchema = z.object({
  name: z.string().min(1, "物料名称不能为空"),
  type: z.enum(materialTypeEnum, {
    errorMap: () => ({ message: "请选择分类" }),
  }),
  code: z
    .string()
    .min(1, "物料号不能为空")
    .regex(/^\d{4}[A-Z]?$/, "物料号格式错误，为8位数字+1位英文"),
  week: z.date({
    required_error: "请选择周次",
    invalid_type_error: "请选择有效的日期",
  }),
  parentMaterialId: z.string().optional(), // 父物料 ID（可选）
});
export type CreateMaterialSchemaType = z.infer<typeof createMaterialSchema>;

export const editBomSchema = z.object({
  quantity: z.coerce
    .number({
      required_error: "请输入有效数字",
      invalid_type_error: "请输入有效数字",
    })
    .min(1, "数量不能小于1"),
});

export const createBomSchema = z.object({
  materialId: z.string().min(1, "请选择子物料"),
  quantity: z.coerce
    .number({
      required_error: "请输入有效数字",
      invalid_type_error: "请输入有效数字",
    })
    .min(1, "数量不能小于1"),
});

export type EditBomSchemaType = z.infer<typeof editBomSchema>;
export type CreateBomSchemaType = z.infer<typeof createBomSchema>;

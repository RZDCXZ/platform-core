import { z } from "zod";

import { materialTypeOptions } from "@/features/material/dto";
import { MaterialType } from "@/features/material/type";

export const editMaterialSchema = z.object({
  name: z.string().min(1, "物料名称不能为空"),
  picture: z.string().optional(),
  description: z.string().optional(),
  remark: z.string().optional(),
  bom: z.array(z.string()).optional(),
  texture: z.string().nullable().optional(),
  supplierIds: z.array(z.string()).optional(),
});

// 资源编辑
export const editMaterialResourceSchema = z.object({
  url: z.string().optional(),
});

export type EditMaterialSchemaType = z.infer<typeof editMaterialSchema>;
export type EditMaterialResourceSchemaType = z.infer<
  typeof editMaterialResourceSchema
>;

export const editBomSchema = z.object({
  quantity: z.coerce.number().min(0, "数量不能小于0"),
});

export type EditBomSchemaType = z.infer<typeof editBomSchema>;

// 子物料编辑
export const editMaterialBomSchema = z.object({
  bom: z.array(z.string()).optional(),
});
export type EditMaterialBomSchemaType = z.infer<typeof editMaterialBomSchema>;

// 创建物料
const materialTypeEnum = materialTypeOptions.map(
  option => option.value
) as [MaterialType, ...MaterialType[]];
export const createMaterialSchema = z.object({
  name: z.string().min(1, "物料名称不能为空"),
   type: z.enum(materialTypeEnum, {
    errorMap: () => ({ message: "请选择分类" }),
  }),
  code: z.string().optional(),
  week: z.date().optional().nullable(),
});
export type CreateMaterialSchemaType = z.infer<typeof createMaterialSchema>;

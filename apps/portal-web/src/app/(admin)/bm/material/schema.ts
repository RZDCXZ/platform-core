import { z } from "zod";

export const editMaterialSchema = z.object({
  name: z.string().min(1, "物料名称不能为空"),
  picture: z.string().optional(),
  description: z.string().optional(),
  remark: z.string().optional(),
  bom: z.array(z.string()).optional(),
});

// 资源编辑
export const editMaterialResourceSchema = z.object({
  url: z.string().optional(),
});

export type EditMaterialSchemaType = z.infer<typeof editMaterialSchema>;
export type EditMaterialResourceSchemaType = z.infer<
  typeof editMaterialResourceSchema
>;

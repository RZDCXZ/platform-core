import { z } from "zod";

export const editMaterialSchema = z.object({
  name: z.string().min(1, "物料名称不能为空"),
  picture: z.string().optional(),
  description: z.string().optional(),
});

export type EditMaterialSchemaType = z.infer<typeof editMaterialSchema>;

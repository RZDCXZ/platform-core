import { z } from "zod";

export const editSupplierSchema = z.object({
  name: z.string().min(1, "供应商名不能为空"),
});

export type EditLabelSchemaType = z.infer<typeof editSupplierSchema>;

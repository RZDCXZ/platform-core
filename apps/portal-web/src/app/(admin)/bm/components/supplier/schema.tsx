import { z } from "zod";

export const editSupplierSchema = z.object({
  name: z.string().min(1, "供应商名不能为空"),
});

export const createSupplierSchema = z.object({
  name: z.string().min(1, "供应商名不能为空"),
});

export type EditSupplierSchemaType = z.infer<typeof editSupplierSchema>;
export type CreateSupplierSchemaType = z.infer<typeof createSupplierSchema>;

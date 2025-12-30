import { z } from "zod";

const baseDeviceMfrSchemaObject = {
  mfrName: z.string().trim().min(1, { message: "制造商名称不能为空" }),
};

export const createDeviceMfrSchema = z.object({
  ...baseDeviceMfrSchemaObject,
});

export const editDeviceMfrSchema = z.object({
  ...baseDeviceMfrSchemaObject,
});

export const searchDeviceMfrSchema = z.object({
  mfrName_like: z.string().optional(),
  mfrNo: z
    .string()
    .optional()
    .refine((val) => !val || /^\d+$/.test(val), {
      message: "请输入有效的数字",
    }),
  id: z.string().optional(),
});

export type EditDeviceMfrSchemaType = z.infer<typeof editDeviceMfrSchema>;
export type CreateDeviceMfrSchemaType = z.infer<typeof createDeviceMfrSchema>;
export type SearchDeviceMfrSchemaType = z.infer<typeof searchDeviceMfrSchema>;

import { isMongoId } from "class-validator";
import { z } from "zod";

export const editProjectSchema = z.object({
  name: z.string().trim().min(1, { message: "项目名不能为空" }),
  collaborators: z.array(z.string()).optional(),
  data: z.string().optional(),
});

export type EditProjectSchemaType = z.infer<typeof editProjectSchema>;

export const createProjectSchema = z.object({
  name: z.string().optional(),
  key: z.string().trim().min(1, { message: "项目KEY不能为空" }),
});

export type CreateProjectSchemaType = z.infer<typeof createProjectSchema>;

export const searchProjectSchema = z.object({
  shortId: z.string().optional(),
  name_like: z.string().optional(),
  key: z.string().optional(),
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchProjectSchemaType = z.infer<
  typeof searchProjectSchema
>;

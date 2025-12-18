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

import { z } from "zod";

export const searchDcaListSchema = z.object({
  title_like: z.string().optional(),
  type: z.array(z.string()).optional(),
  status: z.array(z.string()).optional(),
  assignTo: z.string().optional(),
  author: z.string().optional(),
  tags: z.string().optional(),
});

export type SearchDcaListSchemaType = z.infer<typeof searchDcaListSchema>;

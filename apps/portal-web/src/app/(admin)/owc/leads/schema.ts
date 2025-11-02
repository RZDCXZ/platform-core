import { z } from "zod";

export const searchLeadsSchema = z.object({
  email: z.string().optional(),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchLeadsSchemaType = z.infer<typeof searchLeadsSchema>;

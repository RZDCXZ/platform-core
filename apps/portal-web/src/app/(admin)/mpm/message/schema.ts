import { z } from "zod";

export const searchMessageSchema = z.object({
  key: z.string().optional(),
  title_like: z.string().optional(),
  tags: z.string().optional(),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  messageStatus: z.array(z.string()).optional(),
});

export type SearchMessageSchemaType = z.infer<typeof searchMessageSchema>;

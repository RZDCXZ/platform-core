import { z } from "zod";

export const updateStatusSchema = z.object({
  snList: z.array(z.string()).min(1),
});

export type UpdateStatusSchemaType = z.infer<typeof updateStatusSchema>;

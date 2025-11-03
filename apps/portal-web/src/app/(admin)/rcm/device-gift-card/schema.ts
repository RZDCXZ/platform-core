import { z } from "zod";

export const editDeviceGiftCardSchema = z.object({
  code: z.string().optional(),
  name: z.string().optional(),
  expireAt: z.date().nullable().optional(),
  tags: z.array(z.string()).optional(),
});

export type EditDeviceGiftCardSchemaType = z.infer<typeof editDeviceGiftCardSchema>;

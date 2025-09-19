import { z } from "zod";

export const shopSchema = z.object({
  tmallUrl: z.string().optional(),
  tmallQr: z.string().optional(),
  tikTokCommand: z.string().optional(),
  tikTokQr: z.string().optional(),
  officialUrl: z.string().optional(),
  officialQr: z.string().optional(),
});

export type ShopSchemaType = z.infer<typeof shopSchema>;

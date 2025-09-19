import { z } from "zod";

export const productDetailPageSchema = z.object({
  videoUrl: z.string().optional(),
});

export type ProductDetailPageSchemaType = z.infer<
  typeof productDetailPageSchema
>;

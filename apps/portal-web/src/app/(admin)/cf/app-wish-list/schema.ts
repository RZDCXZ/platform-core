import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchAppWishListSchema = z.object({
  uid: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 用户ID",
    }),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchAppWishListSchemaType = z.infer<
  typeof searchAppWishListSchema
>;

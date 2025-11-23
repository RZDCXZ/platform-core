import { isMongoId } from "class-validator";
import { z } from "zod";

export const createFigurineCardSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "请输入code")
    .regex(
      /^[3456789ABCDEFGHJKMNPQRSTUVWXY]{12}$/,
      '格式有误，请输入"3456789ABCDEFGHJKMNPQRSTUVWXY"范围内的12位字符',
    )
    .transform((val) => `FIG${val}`),
  figurineId: z.string().min(1, "请选择小塑像"),
});

export type CreateFigurineCardSchemaType = z.infer<
  typeof createFigurineCardSchema
>;

export const searchFigurineCardSchema = z.object({
  code: z
    .string()
    .optional()
    .refine((val) => !val || /^FIG[3-9A-Y]{12}$/.test(val), {
      message: "请输入有效的 Code",
    }),
  characterId: z.string().optional(),
  useBy: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 用户ID",
    }),
  useAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  updateAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchFigurineCardSchemaType = z.infer<
  typeof searchFigurineCardSchema
>;

export const redeemFigurineCardSchema = z.object({
  uId: z
    .string()
    .min(1, "请输入兑换用户ID")
    .refine((val) => isMongoId(val), {
      message: "请输入有效的用户ID",
    }),
});

export type RedeemFigurineCardSchemaType = z.infer<
  typeof redeemFigurineCardSchema
>;

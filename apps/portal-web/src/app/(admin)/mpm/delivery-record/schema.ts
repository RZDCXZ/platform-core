import { z } from "zod";

export const searchDeliveryRecordSchema = z.object({
  key: z.string().optional(),
  tags: z.string().optional(),
  title_like: z.string().optional(),
  status: z.array(z.string().optional()),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  sendAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  deliveredAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  readAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchDeliveryRecordSchemaType = z.infer<
  typeof searchDeliveryRecordSchema
>;

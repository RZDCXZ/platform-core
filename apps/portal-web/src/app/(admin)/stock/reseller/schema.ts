import { z } from 'zod';

const baseResellerSchemaObject = {
  name: z.string().trim().min(1, { message: '经销商不能为空' }),
  description: z.string().optional(),
};

export const createResellerSchema = z.object({
  ...baseResellerSchemaObject,
  bu: z.string().trim().min(1, { message: '商业单位不能为空' }),
});

export const editResellerSchema = z.object({
  ...baseResellerSchemaObject,
});

export const searchResellerSchema = z.object({
  name_like: z.string().optional(),
});

export type EditResellerSchemaType = z.infer<typeof editResellerSchema>;
export type CreateResellerSchemaType = z.infer<typeof createResellerSchema>;
export type SearchResellerSchemaType = z.infer<typeof searchResellerSchema>;

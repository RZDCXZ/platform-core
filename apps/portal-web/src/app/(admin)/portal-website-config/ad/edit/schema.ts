import { z } from 'zod';

export const formSchema = z.object({
  items: z.array(
    z.object({
      image: z.string().trim().min(1, { message: '图片不能为空' }),
    }),
  ),
});

export type FormSchemaType = z.infer<typeof formSchema>;

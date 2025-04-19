import { z } from 'zod';

export const importResourceItemSchema = z.object({
  name: z.string().trim().min(1, { message: '资源名不能为空' }),
  contentType: z.string().optional(),
  key: z.string().optional(),
});

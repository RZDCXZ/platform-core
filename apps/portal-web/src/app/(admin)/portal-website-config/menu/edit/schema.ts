import { z } from 'zod';

const menuItemSchema = z.lazy(() =>
  z.object({
    title: z.string().min(1, '菜单标题不能为空'),
    url: z.string(),
    children: z.array(z.lazy((): z.ZodTypeAny => menuItemSchema)).optional(), // 递归定义子菜单
  }),
);

export const menuformSchema = z.object({
  items: z.array(menuItemSchema),
});

export type MenuFormSchemaType = z.infer<typeof menuformSchema>;

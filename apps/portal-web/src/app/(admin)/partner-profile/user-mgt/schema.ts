import { z } from 'zod';

const baseNamespaceSchemaObject = {
  name: z.string().trim().min(1, { message: '名称不能为空' }),
  registerDefaultRoles: z.array(z.string()),
};

export const createNamespaceSchema = z.object({
  ...baseNamespaceSchemaObject,
  key: z
    .string()
    .trim()
    .min(1, { message: 'ID 不能为空' })
    .regex(/^[a-zA-Z][a-zA-Z0-9._-]{0,29}$/, {
      message: '1至30位, 必须以英文字母开头，可以包含数字和以下符号(.-_)',
    }),
});

export const updateNamespaceSchema = z.object({
  ...baseNamespaceSchemaObject,
});

const baseUserSchemaObject = {
  nickname: z.string().trim().min(1, { message: '昵称不能为空' }),
  email: z
    .string()
    .trim()
    .min(1, { message: '邮箱不能为空' })
    .email('邮箱格式错误'),
  roles: z.array(z.string()),
};

export const createUserSchema = z.object({
  ...baseUserSchemaObject,
  password: z.string().trim().min(1, { message: '密码不能为空' }),
});

export const updateUserSchema = z.object({
  ...baseUserSchemaObject,
});

export type CreateNamespaceSchemaType = z.infer<typeof createNamespaceSchema>;
export type UpdateNamespaceSchemaType = z.infer<typeof updateNamespaceSchema>;

export type UpdateUserSchemaType = z.infer<typeof updateUserSchema>;
export type CreateUserSchemaType = z.infer<typeof createUserSchema>;

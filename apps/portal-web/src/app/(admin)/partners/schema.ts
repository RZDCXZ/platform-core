import { z } from "zod";

const basePartnerSchemaObject = {
  name: z.string().trim().min(1, { message: "名称不能为空" }),
  loginNsKey: z.string().min(1, { message: "Login Ns Key 不能为空" }),
  loginEmailDomain: z
    .string()
    .min(1, { message: "Login Email Domain 不能为空" }),
};

const configPartnerSchemaObject = {
  acl: z.object({
    roles: z
      .array(z.string().trim().min(1, { message: "角色范围不能为空" }))
      .min(1, { message: "请选择至少一个角色范围" }),
    namespaces: z
      .array(z.string().trim().min(1, { message: "用户范围不能为空" }))
      .min(1, { message: "请选择至少一个用户范围" }),
    products: z
      .array(z.string().trim().min(1, { message: "产品数据不能为空" }))
      .min(1, { message: "请选择至少一个产品数据范围" }),
  }),
};

const businessPartnerSchemaObject = {
  fullName: z.string().optional(),
  usciCode: z.string().optional(),
  contactName: z.string().optional(),
  contactNum: z.string().optional(),
  // licensePic: z.string().trim().min(1, { message: "营业执照不能为空" }),
  licensePic: z.string(),
};

export const createPartnerSchema = z.object({
  ...basePartnerSchemaObject,
});

export const editPartnerSchema = z.object({
  ...basePartnerSchemaObject,
  ...configPartnerSchemaObject,
  ...businessPartnerSchemaObject,
});

export type EditPartnerSchemaType = z.infer<typeof editPartnerSchema>;
export type CreatePartnerSchemaType = z.infer<typeof createPartnerSchema>;

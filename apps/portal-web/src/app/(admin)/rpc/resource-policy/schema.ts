import { z } from "zod";
const baseResourcePolicySchemaObject = {
  scopeLevel: z.enum(["PARTNER"]),
  resourceType: z.enum(
    [
      "DEVICE_SERIES",
      "PRODUCT",
      "RESELLER",
      "CHARACTER",
      "DEVICE_SELLER",
      "DEVICE_MFR",
      "DEVICE_GEN_RECORD",
    ],
    { errorMap: () => ({ message: "请选择资源类型" }) },
  ),
  displayName: z.string().optional(),
  title: z.string().optional(),
  scope: z.string().min(1, "请选择合作伙伴"),
  resource: z.string().min(1, "请选择资源"),
  displayOrder: z.number({ required_error: "请输入展示顺序" }),
  description: z.string().optional(),
  thumbnail: z.string().optional(),
};
export const createResourcePolicySchema = z.object({
  ...baseResourcePolicySchemaObject,
});

export type CreateResourcePolicySchemaType = z.infer<
  typeof createResourcePolicySchema
>;
export const editResourcePolicySchema = z.object({
  ...baseResourcePolicySchemaObject,
});

export type EditResourcePolicySchemaType = z.infer<
  typeof editResourcePolicySchema
>;

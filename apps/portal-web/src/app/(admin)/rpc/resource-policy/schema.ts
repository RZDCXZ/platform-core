import { z } from "zod";

export const createResourcePolicySchema = z.object({
  scopeLevel: z.enum(["PARTNER"]),
  resourceType: z.enum(
    [
      "DEVICE_SERIES",
      "PRODUCT",
      "RESELLER",
      "CHARACTER",
      "DEVICE_SELLER",
      "DEVICE_MFR",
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
});

export type CreateResourcePolicySchemaType = z.infer<
  typeof createResourcePolicySchema
>;

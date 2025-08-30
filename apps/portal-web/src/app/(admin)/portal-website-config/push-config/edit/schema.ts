import { z } from "zod";

export const portalPushConfigFormSchema = z.object({
  projectId: z.string().min(1, { message: "请选择项目" }),
});

export type PortalPushConfigFormSchemaType = z.infer<
  typeof portalPushConfigFormSchema
>;

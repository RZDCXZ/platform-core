import { z } from "zod";

export const portalAppEditSchema = z.object({
  icon: z.string().min(1, "图标不能为空"),
  name: z.string().min(1, "名称不能为空"),
  notes: z.string(),
  appId: z.string().min(1, "APP ID 不能为空"),
  runParams: z.string().min(1, "Run Params 不能为空"),
  appPermId: z.string().min(1, "APP Permission ID 不能为空"),
  showInList: z.boolean(),
});

export type PortalAppEditSchemaType = z.infer<typeof portalAppEditSchema>;

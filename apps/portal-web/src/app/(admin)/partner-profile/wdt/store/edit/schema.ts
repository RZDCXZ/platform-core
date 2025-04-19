import { z } from "zod";

export const wdtStoreEditSchema = z.object({
  name: z.string().min(1, "店铺名不能为空"),
  reseller: z.string().min(1, "经销商不能为空"),
  outboundType: z.string().min(1, "销售类型不能为空"),
});

export type WdtStoreEditSchemaType = z.infer<typeof wdtStoreEditSchema>;

import { z } from 'zod';

export const wdtWarehouseEditSchema = z.object({
  type: z.string().min(1, '仓库属性不能为空'),
  name: z.string().min(1, '仓库名不能为空'),
});

export type WdtWarehouseEditSchemaType = z.infer<typeof wdtWarehouseEditSchema>;

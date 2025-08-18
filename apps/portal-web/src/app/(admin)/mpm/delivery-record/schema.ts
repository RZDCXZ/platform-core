import { z } from "zod";

export const searchDeliveryRecordSchema = z.object({});

export type SearchDeliveryRecordSchemaType = z.infer<
  typeof searchDeliveryRecordSchema
>;

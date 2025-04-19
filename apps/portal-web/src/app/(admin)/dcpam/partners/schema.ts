import { z } from 'zod';

export const searchPartnerSchema = z.object({
  name_like: z.string().optional(),
  fullName_like: z.string().optional(),
  loginNsKey: z.string().optional(),
  loginEmailDomain: z.string().optional(),
  contactName: z.string().optional(),
  contactNum: z.string().optional(),
});

export type SearchPartnerSchemaType = z.infer<typeof searchPartnerSchema>;

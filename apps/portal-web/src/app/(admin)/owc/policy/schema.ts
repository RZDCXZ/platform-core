import { z } from "zod";

export const policyPageSchema = z.object({
  privacyPolicyContentId: z.string().optional(),
  userAgreementContentId: z.string().optional(),
});

export type PolicyPageSchemaType = z.infer<typeof policyPageSchema>;

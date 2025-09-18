import { WebsiteContentStatus } from "@haivivi/pms-sdk-ts-fetch";
import { pms } from "src/lib/sdk";
import { toPrivacyPolicyPage } from "./dto";

export const getPrivacyPolicyContent = async (
  langCode: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    const res = await pms.getPrivacyPolicyContent({
      path: { langCode },
      query: { status },
    });

    return await toPrivacyPolicyPage(res.data || { langCode });
  } catch (error) {
    return await toPrivacyPolicyPage({ langCode });
  }
};

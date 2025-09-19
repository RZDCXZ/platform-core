import { WebsiteContentStatus } from "@haivivi/pms-sdk-ts-fetch";
import { pms } from "src/lib/sdk";
import { toUserAgreementPage } from "./dto";

export const getUserAgreementContent = async (
  langCode: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    const res = await pms.getUserAgreementContent({
      path: { langCode },
      query: { status },
    });

    return toUserAgreementPage(res.data || {langCode});
  } catch (error) {
    return toUserAgreementPage({langCode});
  }
};

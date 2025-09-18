import { pms } from "src/lib/sdk";
import { toFaqPage } from "./dto";
import { WebsiteContentStatus } from "./type";

export const getFaqContent = async (
  langCode: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    const res = await pms.getFaqContent({
      path: { langCode },
      query: { status },
    });

    if (res.response.status !== 200) {
      throw new Error("Failed to get faq data");
    }

    return toFaqPage(res.data || { langCode });
  } catch (error) {
    return toFaqPage({ langCode });
  }
};

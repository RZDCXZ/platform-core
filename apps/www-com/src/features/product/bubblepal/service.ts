import { pms } from "src/lib/sdk";

import { toBubblepalPage } from "./dto";
import { WebsiteContentStatus } from "./type";

export const getBubblepalContent = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    const res = await pms.getProductDetailContent({
      path: { langCode: lang },
      query: { status },
    });

    if (res.response.status !== 200) {
      throw new Error("Failed to get bubblepal detail data");
    }
    return toBubblepalPage(res.data);
  } catch (error) {
    console.error("getBubblepalContent error", error);
    return null;
  }
};

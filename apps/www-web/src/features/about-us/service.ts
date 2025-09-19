import { pms } from "src/lib/sdk";

import { toAboutUsPage } from "./dto";
import { WebsiteContentStatus } from "./type";

export const getAboutUsContent = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    const res = await pms.getAboutUsContent({
      path: { langCode: lang },
      query: { status },
    });

    if (res.response.status !== 200) {
      throw new Error("Failed to get about us data");
    }

    return toAboutUsPage(res.data);
  } catch (error) {
    return null;
  }
};

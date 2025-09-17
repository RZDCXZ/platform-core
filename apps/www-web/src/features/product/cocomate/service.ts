import { pms } from "src/lib/sdk";

import { toCocomatePage } from "./dto";
import { WebsiteContentStatus } from "./type";

export const getCocomateContent = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    const res = await pms.getCocomateContent({
      path: { langCode: lang },
      query: { status },
    });

    if (res.response.status !== 200) {
      throw new Error("Failed to get cocomate detail data");
    }
    return toCocomatePage(res.data);
  } catch (error) {
    console.error("getCocomateContent error", error);
    return toCocomatePage();
  }
};

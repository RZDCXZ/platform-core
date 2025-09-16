import { pms } from "src/lib/sdk";

import { toCocomatePage } from "./dto";

export const getCocomateContent = async (lang: string) => {
  try {
    const res = await pms.getCocomateContent({
      path: { langCode: lang },
    });

    if (res.response.status !== 200) {
      throw new Error("Failed to get cocomate detail data");
    }
    return toCocomatePage(res.data);
  } catch (error) {
    console.error("getCocomateContent error", error);
    return null;
  }
};

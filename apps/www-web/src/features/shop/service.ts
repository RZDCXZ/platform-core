"use server";

import { pms } from "src/lib/sdk";
import { toShop } from "./dto";
import { WebsiteContentStatus } from "./type";

export const getShop = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    const res = await pms.getShop({
      path: { langCode: lang },
      query: { status },
    });

    if (res.response.status !== 200) {
      throw new Error("Failed to get shop data");
    }

    return toShop(res.data);
  } catch (error) {
    return toShop();
  }
};

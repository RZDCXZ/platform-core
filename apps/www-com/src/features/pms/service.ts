"use server";

import { pms } from "src/lib/sdk";
import { WebsiteContentStatus } from "./types";

export const getGiztoyApplicationContent = async (lang: string) => {
  const res = await pms.getGiztoyApplicationContent({
    path: { langCode: lang },
  });

  if (res.response.status !== 200) {
    throw new Error("Failed to get giztoy application data");
  }

  return res.data;
};

export const getProductDetailContent = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  const res = await pms.getProductDetailContent({
    path: { langCode: lang },
    query: { status },
  });

  if (res.response.status !== 200) {
    throw new Error("Failed to get product detail data");
  }

  return res.data;
};

"use server";

import { pms } from "src/lib/sdk";

export const getGiztoyApplicationContent = async (lang: string) => {
  const res = await pms.getGiztoyApplicationContent({
    path: { langCode: lang },
  });

  if (res.response.status !== 200) {
    throw new Error("Failed to get giztoy application data");
  }

  return res.data;
};

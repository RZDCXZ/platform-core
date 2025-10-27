"use server";

import { pal } from "src/lib/sdk";

export const getTrigger = async (key: string) => {
  try {
    const res = await pal.getTrigger({
      path: { searchCriteria: `key:${key}` },
      cache: "no-store",
    });
    return res;
  } catch (error) {
    return null;
  }
};

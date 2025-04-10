"use server";

import {
  getGiztoyApplicationContent,
  type GiztoyApplicationPage,
} from "src/features/pms";

export async function getGiztoyApplicationData(
  lang: string,
): Promise<GiztoyApplicationPage | null> {
  try {
    return await getGiztoyApplicationContent(lang);
  } catch (err) {
    return null;
  }
}

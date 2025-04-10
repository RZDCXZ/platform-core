"use server";

import {
  getUserAgreementContent,
  type UserAgreementPage,
} from "src/features/pms";

export async function getUserAgreementData(
  lang: string,
): Promise<UserAgreementPage | null> {
  try {
    return await getUserAgreementContent(lang);
  } catch (error) {
    return null;
  }
}

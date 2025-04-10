"use server";

import {
  getPrivacyPolicyContent,
  type PrivacyPolicyPage,
} from "src/features/pms";

export async function getPrivacyPolicyData(
  lang: string,
): Promise<PrivacyPolicyPage | null> {
  try {
    return await getPrivacyPolicyContent(lang);
  } catch (error) {
    return null;
  }
}

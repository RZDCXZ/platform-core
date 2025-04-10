import { getAboutUsContent, type AboutUsPage } from "src/features/pms";

export async function getAboutUsData(
  lang: string,
): Promise<AboutUsPage | null> {
  try {
    return await getAboutUsContent(lang);
  } catch (err) {
    return null;
  }
}

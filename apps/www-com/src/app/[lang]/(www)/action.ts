import { getHomeContent, type HomePage } from "src/features/pms";

export async function getHomePageData(lang: string): Promise<HomePage | null> {
  try {
    return await getHomeContent(lang);
  } catch (err) {
    return null;
  }
}

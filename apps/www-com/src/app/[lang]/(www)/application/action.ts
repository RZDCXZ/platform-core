import { getApplicationContent, type ApplicationPage } from "src/features/pms";

export async function getApplicationData(
  lang: string,
): Promise<ApplicationPage | null> {
  try {
    return await getApplicationContent(lang);
  } catch (err) {
    return null;
  }
}

import { getFaqContent } from "src/features/pms";

export async function getSupportData(lang: string) {
  try {
    const { content } = await getFaqContent(lang);
    return content;
  } catch (err) {
    return [];
  }
}

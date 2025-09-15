import {
  getCocomateContent,
  type ProductDetailPage,
} from "src/features/pms";

export async function getCocomateData(
  lang: string,
): Promise<ProductDetailPage | null> {
  try {
    return await getCocomateContent(lang);
  } catch (err) {
    return null;
  }
}

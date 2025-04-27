import {
  getProductDetailContent,
  type ProductDetailPage,
} from "src/features/pms";

export async function getProductData(
  lang: string,
): Promise<ProductDetailPage | null> {
  try {
    return await getProductDetailContent(lang);
  } catch (err) {
    return null;
  }
}

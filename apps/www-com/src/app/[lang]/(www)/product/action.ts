import {
  getProductDetailContent,
  type ProductDetailPage,
  type WebsiteContentStatus,
} from "src/features/pms";

export async function getProductData(
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
): Promise<ProductDetailPage | null> {
  try {
    return await getProductDetailContent(lang, status);
  } catch (err) {
    return null;
  }
}

import { pms } from "@/lib/sdk";

import { toProductDetailPage } from "./dto";

export async function getProductDetailPage(langCode: string) {
  const res = await pms.getProductDetailContent({ path: { langCode } });
  return toProductDetailPage(res.data);
}

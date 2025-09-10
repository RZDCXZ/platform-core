import { pms } from "@/lib/sdk";

import { toProductDetailPage, type UpsertProductDetailPageDto } from "./dto";

export async function getProductDetailPage(langCode: string) {
  const res = await pms.getProductDetailContent({ path: { langCode } });
  return toProductDetailPage(res.data);
}

export async function upsertProductDetailPage(
  langCode: string,
  data: UpsertProductDetailPageDto,
) {
  const res = await pms.upsertProductDetailContent({
    path: { langCode },
    body: data,
  });
  return toProductDetailPage(res.data);
}

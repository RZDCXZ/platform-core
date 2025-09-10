import { pms } from "@/lib/sdk";

import { toProductDetailPage, type UpsertProductDetailPageDto } from "./dto";

export async function getProductDetailPageList() {
  const res = await pms.listProductDetailContents();
  return (res.data || []).map((item) => toProductDetailPage(item));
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

import { pms } from "@/lib/sdk";

import { toAboutUsPage, type UpsertAboutUsPageDto } from "./dto";

export async function listAboutUsContents() {
  const res = await pms.listAboutUsContents();
  return (res.data || []).map((item) => toAboutUsPage(item));
}

export async function upsertAboutUsContent(
  langCode: string,
  data: UpsertAboutUsPageDto,
) {
  const res = await pms.upsertAboutUsContent({
    path: { langCode },
    body: data,
  });
  return toAboutUsPage(res.data);
}

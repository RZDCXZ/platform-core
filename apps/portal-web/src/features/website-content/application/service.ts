import { pms } from "@/lib/sdk";

import { toApplicationPage, type UpsertApplicationPageDto } from "./dto";

export async function listApplicationContents() {
  const res = await pms.listApplicationContents();
  return (res.data || []).map((item) => toApplicationPage(item));
}

export async function upsertApplicationContent(
  langCode: string,
  data: UpsertApplicationPageDto,
) {
  const res = await pms.upsertApplicationContent({
    path: { langCode },
    body: data,
  });
  return toApplicationPage(res.data);
}

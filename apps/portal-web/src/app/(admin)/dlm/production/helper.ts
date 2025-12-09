import { ListResourcePolicyQuery } from "@/features";
import { ListDeviceGenRecordsQuery } from "@/features/device-gen-record";
import { parsePaginationParams } from "@/helpers/search";
import { SearchParamsType } from "@/types/search";

function makeInCondition(title: string, cond: string | string[]): string[] {
  const result: string[] = [];
  if (Array.isArray(cond)) {
    cond.forEach((item) => result.push(`${title}:${item}`));
  } else {
    result.push(`${title}:${cond}`);
  }
  return result;
}

export const toQuery = (
  partnerId: string,
  searchParams: SearchParamsType,
  defaults: {
    mfrIds: string[];
    sellerIds: string[];
    seriesIds: string[];
    skus: string[];
  },
): ListResourcePolicyQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const { mfrId, sellerId, seriesId, sku, title, ...rest } = searchParams;
  const { mfrIds, sellerIds, seriesIds, skus } = defaults;

  const shell = {
    $and: [
      { filters: { $in: makeInCondition("mfrId", mfrId ?? mfrIds) } },
      { filters: { $in: makeInCondition("sellerId", sellerId ?? sellerIds) } },
      { filters: { $in: makeInCondition("seriesId", seriesId ?? seriesIds) } },
      { filters: { $in: makeInCondition("sku", sku ?? skus) } },
    ],
  };

  return {
    ...rest,
    scopes: [`PARTNER:${partnerId}`],
    resourceType: "DEVICE_GEN_RECORD",
    populate: true,
    offset,
    limit: limit || 20, // 默认每页20条
    sort: (rest.sort ?? "-createAt") as ListDeviceGenRecordsQuery["sort"],
    title: Array.isArray(title) ? title[0] : title,
    mongoQuery: JSON.stringify(shell),
  };
};

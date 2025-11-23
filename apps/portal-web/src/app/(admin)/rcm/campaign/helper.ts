import { ListCampaignQuery } from "@/features/campaign";
import { parsePaginationParams, parseToArray } from "@/helpers/search";
import { SearchParamsType } from "@/types/search";

export const toQuery = (searchParams: SearchParamsType): ListCampaignQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const sort = Array.isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;

  return {
    offset,
    limit,
    sort: (sort || "-createAt") as ListCampaignQuery["sort"],
    name_like: searchParams.name as string | undefined,
    "freePlan.id": searchParams.planId as string | undefined,
    gtmLabels: parseToArray(searchParams.gtmLabels),
  };
};

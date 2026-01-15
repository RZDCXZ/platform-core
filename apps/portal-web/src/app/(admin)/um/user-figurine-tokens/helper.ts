import type { ListUserFigurineTokensQuery } from "@/features/user-figurine-tokens";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

export const toQuery = (
  searchParams: SearchParamsType,
): ListUserFigurineTokensQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const sort = Array.isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;

  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !/(\.start|\.end)$/.test(key),
    ),
  );

  const {
    isTradable,
    isInProtectionPeriod,
    transferringTo_exists,
    nickname,
    ...otherParams
  } = restParams;

  const query: ListUserFigurineTokensQuery = {
    offset,
    limit,
    sort: (sort || "-createAt") as ListUserFigurineTokensQuery["sort"],
    count: true,
    nickname_like: nickname as string | undefined,
    ...timeParams,
    ...otherParams,
  };

  const now = new Date();

  if (isTradable === "true") {
    query.transferUnlockAt_lte = now;
  } else if (isTradable === "false") {
    query.transferUnlockAt_gt = now;
  }

  if (isInProtectionPeriod === "true") {
    query.withdrawableAfter_gt = now;
  } else if (isInProtectionPeriod === "false") {
    query.withdrawableAfter_lte = now;
  }

  if (transferringTo_exists === "true") {
    query.transferringTo_exists = true;
  } else if (transferringTo_exists === "false") {
    query.transferringTo_exists = false;
  }

  return query;
};

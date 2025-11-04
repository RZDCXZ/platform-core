import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import { listFeedback, ListFeedbackQuery } from "@/features/feedback";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { AppWishListSearchBar } from "./app-wish-list-search";
import { AppWishListTable } from "./app-wish-list-table";
import { AppWishListProvider } from "./use-app-wish-list";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "用户反馈 - 心愿单 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListFeedbackQuery => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "10",
  });
  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(([key]) => !/(\.start|\.end)$/.test(key)),
  );
  return {
    offset,
    limit,
    sort: "-createAt",
    type: "APP_WISH_LIST",
    ...restParams,
    ...timeParams,
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: appWishLists, total } = await listFeedback(
    toQuery(searchParams),
  );

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "用户反馈",
            path: routes.apps.cf.index.path,
          },
          {
            label: "心愿单",
            active: true,
          },
        ]}
      />
      <AppWishListProvider
        appWishLists={appWishLists}
        total={total}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <AppWishListSearchBar />
          <AppWishListTable />
        </div>
      </AppWishListProvider>
    </div>
  );
}

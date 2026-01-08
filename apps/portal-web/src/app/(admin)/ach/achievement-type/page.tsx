import { isArray } from "lodash";
import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { ListAchievementTypeQuery, listAchievementTypes } from "@/features/achievement-type";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { AchievementTypeSearchBar } from "./achievement-type-search";
import { AchievementTypeTable } from "./achievement-type-table";
import { AchievementTypeProvider } from "./use-achievement-type";

export const metadata: Metadata = {
  title: "成就管理 - 成就分类 - Portal",
};

const toQuery = (searchParams: SearchParamsType) => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "20",
  });
  const { sort, id, name_like } = searchParams;
  return {
    limit,
    offset,
    sort: (sort as ListAchievementTypeQuery["sort"]) || "-createAt",
    name_like: name_like as string | undefined,
    id: id ? ([id] as string[]) : undefined,
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: achievementTypes, total } = await listAchievementTypes(
    toQuery(searchParams),
  );

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "成就管理",
            path: routes.apps.ach.config.path,
          },
          {
            label: "成就分类",
            active: true,
          },
        ],
      }}
    >
      <AchievementTypeProvider
        achievementTypes={achievementTypes}
        total={total}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <AchievementTypeSearchBar />
        <AchievementTypeTable />
      </AchievementTypeProvider>
    </ContentContainer>
  );
}


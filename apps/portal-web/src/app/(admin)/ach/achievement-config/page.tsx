import { isArray } from "lodash";
import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { ListAchievementQuery, listAchievements } from "@/features/achievement";
import { listAchievementTypes } from "@/features/achievement-type/service";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { AchievementConfigSearchBar } from "./achievement-config-search";
import { AchievementConfigTable } from "./achievement-config-table";
import { AchievementConfigProvider } from "./use-achievement-config";

export const metadata: Metadata = {
  title: "成就管理 - 成就设置 - Portal",
};

const toQuery = (searchParams: SearchParamsType) => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "20",
  });
  const { sort, id, achievementTypeId, name_like } = searchParams;
  return {
    limit,
    offset,
    sort: (sort as ListAchievementQuery["sort"]) || "-createAt",
    achievementTypeId: achievementTypeId as string | undefined,
    name_like: name_like as string | undefined,
    id: id ? ([id] as string[]) : undefined,
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: achievements, total } = await listAchievements(
    toQuery(searchParams),
  );
  const { result: achievementTypes } = await listAchievementTypes({
    limit: 1000,
    count: false,
  });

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
            label: "成就设置",
            active: true,
          },
        ],
      }}
    >
      <AchievementConfigProvider
        achievements={achievements}
        total={total}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        achievementTypes={achievementTypes}
      >
        <AchievementConfigSearchBar />
        <AchievementConfigTable />
      </AchievementConfigProvider>
    </ContentContainer>
  );
}

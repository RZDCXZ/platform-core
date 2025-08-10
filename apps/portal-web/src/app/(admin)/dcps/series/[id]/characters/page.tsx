import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { PageTitle } from "@/components/page-title";
import {
  ScopeLevelEnum,
  type ListCharacterByPolicyQuery,
} from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import {
  getDeviceSeriesDetail,
  listAccessPoliciesWithCharacter,
  listAllCharacterInSeries,
  listAllTags,
} from "./action";
import { CharacterTableInSeries } from "./character-table";
import CharactersSearchBarInSeries from "./characters.search";
import { CharactersInSeriesProvider } from "./use-characters";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "角色管理 - Portal",
};
const toQuery = (
  scope: string[],
  searchParams: SearchParamsType,
): ListCharacterByPolicyQuery & { status?: ShelfStatus } => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    ...(searchParams.tagIds && {
      tagIds: lodash.isArray(searchParams.tagIds)
        ? searchParams.tagIds
        : [searchParams.tagIds],
    }),
    scope,
    sort: "displayOrder",
    scopeLevel: ScopeLevelEnum.USER_SCOPE,
  };
};

async function CharacterListPage(props: {
  params: Promise<Record<string, string>>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { data: series } = await getDeviceSeriesDetail(params.id);
  if (!series) {
    return notFound();
  }
  const charactersResp = await listAllCharacterInSeries(
    toQuery([String(series.seriesNo)], searchParams),
  );

  const { data: tags = [] } = await listAllTags({});

  const { data: accessPolicies = [] } = await listAccessPoliciesWithCharacter([
    String(series.seriesNo),
  ]);
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容企业自管理",
            path: routes.apps.dcps.index.path,
          },
          {
            label: "设备系列",
            path: routes.apps.dcps.index.path,
          },
          {
            label: "角色上下架",
            active: true,
          },
        ]}
      />
      <CharactersInSeriesProvider
        accessPolicies={accessPolicies}
        characters={charactersResp.data?.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        seriesId={params.id}
        seriesNo={String(series.seriesNo)}
        seriesName={series.seriesName}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        tags={tags}
        total={charactersResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <CharactersSearchBarInSeries />
          <CharacterTableInSeries />
        </div>
      </CharactersInSeriesProvider>
    </div>
  );
}

export default CharacterListPage;

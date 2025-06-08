import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { listAllTags } from "@/app/(admin)/dcpam/partners/[id]/characters/action";
import { PageTitle } from "@/components/page-title";
import {
  ScopeLevelEnum,
  type ListCharacterByPolicyQuery,
} from "@/features/character";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import {
  getDeviceSeriesDetail,
  listAccessPoliciesWithCharacter,
  listAllCharacterInSeries,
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
): ListCharacterByPolicyQuery & { status?: string } => {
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
            active: true,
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
        title="角色上下架"
      />
      <CharactersInSeriesProvider
        accessPolicies={accessPolicies}
        characters={charactersResp.data?.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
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

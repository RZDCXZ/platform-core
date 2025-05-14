import { lodash } from "@repo/ts-utils/lodash";

import { listAllTags } from "@/app/(admin)/dcpam/partners/[id]/characters/action";
import { PageContainer } from "@/components/page-container";
import {
  ScopeLevelEnum,
  type ListCharacterByPolicyQuery,
} from "@/features/character";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import {
  getDeviceSeriesName,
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
    scopeLevel: ScopeLevelEnum.NAMESPACE,
  };
};

async function CharacterListPage(props: {
  params: Promise<Record<string, string>>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const charactersResp = await listAllCharacterInSeries(
    toQuery([params.id], searchParams),
  );
  const { data: seriesName = "" } = await getDeviceSeriesName(params.id);
  const { data: tags = [] } = await listAllTags({});

  const { data: accessPolicies = [] } = await listAccessPoliciesWithCharacter([
    params.id,
  ]);
  return (
    <PageContainer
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
    >
      <CharactersInSeriesProvider
        accessPolicies={accessPolicies}
        characters={charactersResp.data?.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        seriesId={params.id}
        seriesName={seriesName}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        tags={tags}
        total={charactersResp.data?.total || 0}
      >
        <div className="space-y-6 pt-4">
          <CharactersSearchBarInSeries />
          <CharacterTableInSeries />
        </div>
      </CharactersInSeriesProvider>
    </PageContainer>
  );
}

export default CharacterListPage;

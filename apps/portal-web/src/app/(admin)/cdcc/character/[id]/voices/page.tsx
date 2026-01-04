import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getCharacter } from "@/features/character";
import { type ListVoiceWithAccessPolicyQuery } from "@/features/voice";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listAccessPoliciesWithVoice, listAllVoiceWithPolicy } from "./action";
import { VoiceProvider } from "./use-voices";
import { VoiceTable } from "./voices-table";
import VoiceSearchBar from "./voices.search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "角色管理 - Portal",
};
const toQuery = (
  scope: string[],
  searchParams: SearchParamsType,
): ListVoiceWithAccessPolicyQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    scope,
  };
};

async function VoiceListPage(props: {
  params: Promise<Record<string, string>>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const voiceResp = await listAllVoiceWithPolicy(
    toQuery([params.id], searchParams),
  );
  const character = await getCharacter(params.id);

  const { data: accessPolicies = [] } = await listAccessPoliciesWithVoice([
    params.id,
  ]);
  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        showBack: true,
        breadCrumbItems: [
          {
            label: "角色数字内容配置",
            path: routes.apps.cdcc.index.path,
          },
          {
            label: "角色列表",
            path: routes.apps.cdcc.index.path,
          },
          {
            label: `角色"${character.name}"的声音配置`,
            active: true,
          },
        ],
      }}
    >
      <VoiceProvider
        accessPolicies={accessPolicies}
        characterName={character.name}
        voices={voiceResp.data?.result || []}
        characterId={params.id}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={voiceResp.data?.total || 0}
      >
        <VoiceSearchBar />
        <VoiceTable />
      </VoiceProvider>
    </ContentContainer>
  );
}

export default VoiceListPage;

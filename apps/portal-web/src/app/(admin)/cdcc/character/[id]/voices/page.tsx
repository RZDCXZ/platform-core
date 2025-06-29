import { lodash } from "@repo/ts-utils/lodash";

import { PageTitle } from "@/components/page-title";
import { type ListVoiceWithAccessPolicyQuery } from "@/features/voice";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import {
  getCharacterName,
  listAccessPoliciesWithVoice,
  listAllTTSModels,
  listAllVoiceWithPolicy,
} from "./action";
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
  const { data: characterName = "" } = await getCharacterName(params.id);

  const { data: ttsModels = [] } = await listAllTTSModels({});
  const { data: accessPolicies = [] } = await listAccessPoliciesWithVoice([
    params.id,
  ]);
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "角色数字内容配置",
            active: true,
          },
          {
            label: "角色列表",
            path: routes.apps.cdcc.index.path,
          },
          {
            label: "声音配置",
            active: true,
          },
        ]}
        title="声音配置"
      />
      <VoiceProvider
        accessPolicies={accessPolicies}
        characterName={characterName}
        voices={voiceResp.data?.result || []}
        characterId={params.id}
        ttsModels={ttsModels}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={voiceResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <VoiceSearchBar />
          <VoiceTable />
        </div>
      </VoiceProvider>
    </div>
  );
}

export default VoiceListPage;

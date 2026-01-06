import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { listLabelsAction } from "@/app/(admin)/dce/components/label/action.ts";
import { listTTSModels } from "@/features/tts-model";
import type { ListVoiceQuery } from "@/features/voice";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listAllVoices } from "./action";
import { VoiceProvider } from "./use-voice";
import { VoiceSearchBar } from "./voice-search";
import { VoiceTable } from "./voice-table";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "声音编辑 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListVoiceQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    sort: "-createAt",
  };
};

export default async function VoicePage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const voiceRes = await listAllVoices(toQuery(searchParams));
  const ttsModelsResp = await listTTSModels({ limit: 1000 });
  const ttsModels = ttsModelsResp.result ?? [];
  const labels = (await listLabelsAction({ sort: "-createAt" })).data ?? [];

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "数字内容编辑",
            path: routes.apps.dce.index.path,
          },
          {
            label: "声音编辑",
            active: true,
          },
        ],
      }}
    >
      <VoiceProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={voiceRes.data?.total || 0}
        voices={voiceRes.data?.result || []}
        ttsModels={ttsModels}
        labels={labels}
      >
        <VoiceSearchBar />
        <VoiceTable />
      </VoiceProvider>
    </ContentContainer>
  );
}

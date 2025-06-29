import { lodash } from "@repo/ts-utils/lodash";

import {
  listAllTTSModels,
  listAllVoices,
} from "@/app/(admin)/dce/voice/action";
import { VoiceProvider } from "@/app/(admin)/dce/voice/use-voice";
import { VoiceTab } from "@/app/(admin)/dce/voice/voice-tab";
import { PageTitle } from "@/components/page-title";
import type { ListVoiceQuery } from "@/features/voice";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { VoiceTechInfoTable } from "./tech-info-table";
import VoiceTechInfoSearchBar from "./tech-info.search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "技术信息 - 数字内容编辑 - Portal",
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

export default async function VoiceTechInfoPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const voiceRes = await listAllVoices(toQuery(searchParams));
  const ttsModels = (await listAllTTSModels()).data ?? [];
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容编辑",
            active: true,
          },
          {
            label: "声音编辑",
            active: true,
          },
        ]}
        title="声音编辑"
      />

      <VoiceProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={voiceRes.data?.total || 0}
        ttsModels={ttsModels}
        voices={voiceRes.data?.result || []}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <VoiceTab />
          <VoiceTechInfoSearchBar />
          <VoiceTechInfoTable />
        </div>
      </VoiceProvider>
    </div>
  );
}

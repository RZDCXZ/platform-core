import { lodash } from "@repo/ts-utils/lodash";
import type { Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import type { ListVoiceQuery } from "@/features/voice";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { listAllTTSModels, listAllVoices } from "../action";
import { VoiceProvider } from "../use-voice";
import { VoiceTechInfoTable } from "./tech-info-table";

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

export default async function VoiceTechInfoPage({
  searchParams,
}: {
  searchParams: SearchParamsType;
}) {
  const voiceRes = await listAllVoices(toQuery(searchParams));
  const ttsModels = (await listAllTTSModels()).data ?? [];
  return (
    <div className="h-[calc(100vh-104px)] overflow-hidden flex flex-col gap-y-4">
      <PageTitle
        breadCrumbItems={[
          { label: "数字内容编辑", active: true },
          { label: "声音编辑", active: true },
        ]}
        title="声音编辑"
      />

      <VoiceProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={voiceRes.data?.total || 0}
        ttsModels={ttsModels}
        voices={voiceRes.data?.result || []}
      >
        <div className="flex flex-col flex-grow overflow-hidden">
          <VoiceTechInfoTable />
        </div>
      </VoiceProvider>
    </div>
  );
}

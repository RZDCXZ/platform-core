import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import { listAudioTrack, listSuggestTags } from "@/features/audio-track";
import { ListAudioTrackQuery } from "@/features/audio-track/type";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { AudioTrackTable } from "./audio-track-table";
import { AudioTrackProvider } from "./use-audio-track";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "曲库 - 曲库 - Portal",
};
const toQuery = (searchParams: SearchParamsType): ListAudioTrackQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    limit,
    offset,
    sort: "-createAt",
  };
};
export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: audioTracks, total } = await listAudioTrack(
    toQuery(searchParams),
  );
  const { result: suggestTags } = await listSuggestTags({ limit: 1000 });

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "曲库",
            path: routes.apps.dlm.index.path,
          },
          {
            label: "曲库",
            active: true,
          },
        ]}
      />
      <AudioTrackProvider
        audioTracks={audioTracks}
        suggestTags={suggestTags}
        total={total}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <AudioTrackTable />
        </div>
      </AudioTrackProvider>
    </div>
  );
}

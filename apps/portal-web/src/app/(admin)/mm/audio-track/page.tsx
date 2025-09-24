import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import dayjs from "@/dayjs-config";
import { listAudioTrack, listSuggestTags } from "@/features/audio-track";
import { ListAudioTrackQuery } from "@/features/audio-track/type";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { AudioTrackSearchBar } from "./audio-track-search";
import { AudioTrackTable } from "./audio-track-table";
import { AudioTrackProvider } from "./use-audio-track";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "曲库 - 曲库 - Portal",
};
const toQuery = (searchParams: SearchParamsType): ListAudioTrackQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const updateAtStart = Array.isArray(searchParams["updateAt.start"])
    ? searchParams["updateAt.start"][0]
    : searchParams["updateAt.start"];
  const updateAtEnd = Array.isArray(searchParams["updateAt.end"])
    ? searchParams["updateAt.end"][0]
    : searchParams["updateAt.end"];
  const updateAt_gt = updateAtStart ? dayjs(updateAtStart).toDate() : undefined;
  const updateAt_lte = updateAtEnd ? dayjs(updateAtEnd).toDate() : undefined;
  let tags: string[] | undefined;
  if (typeof searchParams.tags === "string") {
    tags = searchParams.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
  } else if (Array.isArray(searchParams.tags)) {
    tags = searchParams.tags.filter(
      (tag): tag is string => typeof tag === "string",
    );
  } else {
    tags = undefined;
  }
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !key.startsWith("updateAt."),
    ),
  );
  return {
    offset,
    limit,
    sort: "-createAt",
    ...restParams,
    updateAt_gt,
    updateAt_lte,
    tags,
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
          <AudioTrackSearchBar />
          <AudioTrackTable />
        </div>
      </AudioTrackProvider>
    </div>
  );
}

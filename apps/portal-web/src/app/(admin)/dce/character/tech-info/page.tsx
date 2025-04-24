import { lodash } from "@repo/ts-utils/lodash";
import type { Metadata } from "next";

import {
  listAllCharacters,
  listAllSeries,
  listAllTunedLlm,
  listAllVoices,
} from "@/app/(admin)/dce/character/action";
import { TechInfoTable } from "./tech-info-table";
import TechInfoSearchBar from "./tech-info-search";
import { CharacterProvider } from "@/app/(admin)/dce/character/use-character";
import { PageTitle } from "@/components/page-title";
import {
  CharacterTypeEnum,
  type ListCharactersQuery,
  type Tag,
  type TunedLLM,
} from "@/features/character";
import type { Voice } from "@/features/voice";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

export const metadata: Metadata = {
  title: "技术信息 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListCharactersQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const { tagIds } = searchParams;
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
    type: CharacterTypeEnum.IP,
    ...(tagIds && { tagIds: lodash.isArray(tagIds) ? tagIds : [tagIds] }),
  };
};

export default async function InfoPage({
  searchParams,
}: {
  searchParams: SearchParamsType;
}) {
  let voices: Voice[] = [];
  let tunedLlms: TunedLLM[] = [];
  let tags: Tag[] = [];

  voices = (await listAllVoices({})).data ?? [];
  tunedLlms = (await listAllTunedLlm({})).data ?? [];

  const characterRes = await listAllCharacters(toQuery(searchParams));
  const { data: series } = await listAllSeries();

  return (
    <div className="h-[calc(100vh-104px)] overflow-hidden flex flex-col gap-y-4">
      <PageTitle
        breadCrumbItems={[
          { label: "数字内容编辑", active: true },
          { label: "角色编辑", active: true },
        ]}
        title="角色编辑"
      />

      <CharacterProvider
        characters={characterRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        series={series ?? []}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        tags={tags}
        total={characterRes.data?.total || 0}
        tunedLlms={tunedLlms}
        voices={voices}
      >
        <div className="flex flex-col flex-grow overflow-hidden gap-y-4">
          <TechInfoSearchBar />
          <TechInfoTable />
        </div>
      </CharacterProvider>
    </div>
  );
}

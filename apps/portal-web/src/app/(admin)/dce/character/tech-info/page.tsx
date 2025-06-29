import { lodash } from "@repo/ts-utils/lodash";

import {
  listAllCharacters,
  listAllTunedLlm,
  listAllVoices,
} from "@/app/(admin)/dce/character/action";
import CharacterTab from "@/app/(admin)/dce/character/character-tab";
import { CharacterProvider } from "@/app/(admin)/dce/character/use-character";
import { PageTitle } from "@/components/page-title";
import {
  CharacterTypeEnum,
  type ListCharactersQuery,
  type TunedLLM,
} from "@/features/character";
import type { Voice } from "@/features/voice";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import TechInfoSearchBar from "./tech-info-search";
import { TechInfoTable } from "./tech-info-table";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "技术信息 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListCharactersQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
    type: CharacterTypeEnum.IP,
  };
};

export default async function InfoPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  let voices: Voice[] = [];
  let tunedLlms: TunedLLM[] = [];

  voices = (await listAllVoices({})).data ?? [];
  tunedLlms = (await listAllTunedLlm({})).data ?? [];

  const characterRes = await listAllCharacters(toQuery(searchParams));

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容编辑",
            active: true,
          },
          {
            label: "角色编辑",
            active: true,
          },
        ]}
        title="角色编辑"
      />

      <CharacterProvider
        characters={characterRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={characterRes.data?.total || 0}
        tunedLlms={tunedLlms}
        voices={voices}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <CharacterTab />
          <TechInfoSearchBar />
          <TechInfoTable />
        </div>
      </CharacterProvider>
    </div>
  );
}

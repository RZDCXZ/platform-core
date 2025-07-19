import { lodash } from "@repo/ts-utils/lodash";

import { PageTitle } from "@/components/page-title";
import { settings } from "@/config";
import { type ListCharactersQuery } from "@/features/character";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import {
  listAllCharacters,
  listAllSeries,
  listAllTags,
  listAllTunedLlm,
  listAllVoices,
} from "./action";
import CharacterSearchBar from "./character-search";
import { CharacterTable } from "./character-table";
import FigurineInfoDrawer from "./figurine-edit/figurine-edit-drawer";
import TriggerInfoDrawer from "./trigger-edit/trigger-edit-drawer";
import { CharacterProvider } from "./use-character";
import { FigurineProvider } from "./use-figurine";
import { TriggerProvider } from "./use-trigger";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "角色编辑 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListCharactersQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const { tagIds } = searchParams;
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
    ...(tagIds && { tagIds: lodash.isArray(tagIds) ? tagIds : [tagIds] }),
  };
};

export default async function InfoPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const currentTab = (searchParams.tab as string) || "base-info";

  const tags = (await listAllTags({})).data ?? [];
  const voices = (await listAllVoices({})).data ?? [];
  const tunedLlms = (await listAllTunedLlm({})).data ?? [];

  const characterRes = await listAllCharacters(toQuery(searchParams));
  const { data: series } = await listAllSeries();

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
        <TriggerProvider wwwEndpoint={settings.www.endpoint}>
          <FigurineProvider>
            <div className="flex grow flex-col gap-y-6 overflow-hidden">
              <CharacterSearchBar />
              <CharacterTable currentTab={currentTab} />
              <TriggerInfoDrawer />
              <FigurineInfoDrawer />
            </div>
          </FigurineProvider>
        </TriggerProvider>
      </CharacterProvider>
    </div>
  );
}

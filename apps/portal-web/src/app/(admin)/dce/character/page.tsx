import { isArray } from "lodash";

import { listLabelsAction } from "@/app/(admin)/dce/components/label/action.ts";
import { PageTitle } from "@/components/page-title";
import { settings } from "@/config";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import {
  fetchAllScopesAction,
  listAllCharacters,
  listAllTags,
  listAllTunedLlm,
  fetchAllVoicesAction,
  fetchAllChatTopicsAction,
  fetchAllDeviceSeriesAction,
} from "./action";
import CharacterSearchBar from "./character-search";
import { CharacterTable } from "./character-table";
import FigurineInfoDrawer from "./figurine-edit/figurine-edit-drawer";
import TriggerInfoDrawer from "./trigger-edit/trigger-edit-drawer";
import { ListCharactersExpandQuery } from "./types";
import { CharacterProvider } from "./use-character";
import { FigurineProvider } from "./use-figurine";
import { TriggerProvider } from "./use-trigger";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "角色编辑 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListCharactersExpandQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const { tagIds } = searchParams;
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
    ...(tagIds && { tagIds: isArray(tagIds) ? tagIds : [tagIds] }),
  };
};

export default async function InfoPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  const tags = (await listAllTags({})).data ?? [];
  const labels = (await listLabelsAction({sort: "-createAt"})).data ?? [];
  const tunedLlms = (await listAllTunedLlm({})).data ?? [];
  const voices = (await fetchAllVoicesAction()).data ?? [];
  const scopes = (await fetchAllScopesAction()).data ?? [];
  const deviceSeries = (await fetchAllDeviceSeriesAction()).data ?? [];
  const chatTopics = (await fetchAllChatTopicsAction()).data ?? [];

  const characterRes = await listAllCharacters(toQuery(searchParams));

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容编辑",
            path: routes.apps.dce.index.path,
          },
          {
            label: "角色编辑",
            active: true,
          },
        ]}
      />

      <CharacterProvider
        characters={characterRes.data?.result ?? []}
        pageIndex={
          searchParams.pageIndex ? Number(searchParams.pageIndex) : 0
        }
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        tags={tags}
        labels={labels}
        total={characterRes.data?.total || 0}
        tunedLlms={tunedLlms}
        voices={voices}
        scopes={scopes}
        deviceSeries={deviceSeries}
        chatTopics={chatTopics}
      >
        <TriggerProvider wwwEndpoint={settings.www.endpoint}>
          <FigurineProvider>
            <div className="flex grow flex-col gap-y-6 overflow-hidden">
              <CharacterSearchBar />
              <CharacterTable />
              <TriggerInfoDrawer />
              <FigurineInfoDrawer />
            </div>
          </FigurineProvider>
        </TriggerProvider>
      </CharacterProvider>
    </div>
  );
}

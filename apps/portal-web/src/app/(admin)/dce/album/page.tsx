import { isArray } from "lodash";
import { type Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import { ListAlbumQuery } from "@/features/album";
import { listCharacters } from "@/features/character";
import { listDeviceSeries } from "@/features/device-series";
import { listScopes } from "@/features/namespace";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { type SearchParamsType } from "@/types/search";

import { listAllAlbums, } from "./action";
import { AlbumSearchBar } from "./album-search";
import { AlbumTable } from "./album-table";
import { AlbumProvider } from "./use-album";

export const metadata: Metadata = {
  title: "专辑编辑 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListAlbumQuery => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "10",
  });
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
  };
};

export default async function AlbumPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const albumRes = await listAllAlbums(toQuery(searchParams));
  const scopes = (await listScopes({ limit: 1000, count: false })).result ?? [];
  const deviceSeries = (
    await listDeviceSeries({ limit: 1000, count: false })
  ).result ?? [];
  const characters = (await listCharacters({ limit: 1000 })).result ?? [];
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容编辑",
            path: routes.apps.dce.index.path,
          },
          {
            label: "专辑编辑",
            active: true,
          },
        ]}
      />

      <AlbumProvider
        albums={albumRes.data?.result ?? []}
        pageIndex={
          searchParams.pageIndex ? Number(searchParams.pageIndex) : 0
        }
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={albumRes.data?.total || 0}
        scopes={scopes}
        deviceSeries={deviceSeries}
        characters={characters}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <AlbumSearchBar />
          <AlbumTable />
        </div>
      </AlbumProvider>
    </div>
  );
}


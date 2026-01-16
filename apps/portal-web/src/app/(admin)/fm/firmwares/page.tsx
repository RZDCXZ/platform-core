import { isArray } from "lodash";
import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { ListFirmwareQuery, listFirmwares } from "@/features/firmware";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { FirmwareExtraDrawer } from "./extra/firmware-extra-drawer";
import { FirmwaresSearchBar } from "./firmwares-search";
import { FirmwaresTable } from "./firmwares-table";
import { FirmwaresProvider } from "./use-firmwares";

export const metadata: Metadata = {
  title: "固件管理 - 固件管理 - Portal",
};

const toQuery = (searchParams: SearchParamsType) => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "20",
  });
  const { sort, depot, version } = searchParams;
  return {
    limit,
    offset,
    sort: (sort as ListFirmwareQuery["sort"]) || "-createAt",
    depot: depot as string | undefined,
    version: version as string | undefined,
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: firmwares, total } = await listFirmwares(
    toQuery(searchParams),
  );
  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "固件管理",
            path: routes.apps.fm.firmwares.path,
          },
          {
            label: "固件管理",
            active: true,
          },
        ],
      }}
    >
      <FirmwaresProvider
        firmwares={firmwares}
        total={total}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <FirmwaresSearchBar />
        <FirmwaresTable />
        <FirmwareExtraDrawer />
      </FirmwaresProvider>
    </ContentContainer>
  );
}

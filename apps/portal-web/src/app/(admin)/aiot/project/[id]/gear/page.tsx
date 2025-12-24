import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { listProjectGears, type ListProjectGearsQuery } from "@/features/aiot/gear";
import { getProject } from "@/features/aiot/project";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { GearSearchBar } from "./gear-search";
import { GearTable } from "./gear-table";
import { GearProvider } from "./use-gear";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AIoT - 设备 - Portal",
};

const toQuery = (
  searchParams: SearchParamsType,
): ListProjectGearsQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
  };
};

export default async function GearsPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParamsType>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const projectId = params.id;

  // 获取设备数据
  const gears = await listProjectGears(
    projectId,
    { ...toQuery(searchParams), count: false },
  );

  const project = await getProject(projectId);

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        showBack: true,
        breadCrumbItems: [
          {
            label: "AIoT",
            path: routes.apps.aiot.index.path,
          },
          {
            label: "项目列表",
            path: routes.apps.aiot.project.index.path,
          },
          {
            label: `项目"${project.name}"的设备`,
            active: true,
          },
        ],
      }}
    >
      <GearProvider
        gears={gears ?? []}
        total={gears.length || 0}
        projectId={projectId}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <GearSearchBar />
        <GearTable />
      </GearProvider>
    </ContentContainer>
  );
}

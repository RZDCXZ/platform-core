import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { ListProjectQuery, listProjects } from "@/features/aiot/project";
import { getMyInfo } from "@/features/auth/service";
import { listUsers } from "@/features/user";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import ProjectSearchForm from "./project-search-form";
import { ProjectTable } from "./project-table";
import { ProjectProvider } from "./use-project";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AIoT - 项目列表 - Portal",
};

const toQuery = (
  searchParams: SearchParamsType,
  relatedUserId?: string,
): ListProjectQuery => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "10",
  });

  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !/(\.start|\.end)$/.test(key),
    ),
  );
  return {
    relatedUserId,
    offset,
    limit,
    sort: "-createAt",
    ...restParams,
    ...timeParams,
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  // 获取当前登录用户信息
  const myInfo = await getMyInfo();
  // 获取数据
  const { result: projects, total } = await listProjects(
    toQuery(searchParams, myInfo.id),
  );

  // 根据当前用户的 scope（partner）查询该 partner 下的所有用户
  const { result: allPartnerUsers } = await listUsers({
    scope: [myInfo.scope],
    limit: 1000,
  });

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "AIoT",
            path: routes.apps.aiot.index.path,
          },
          {
            label: "项目列表",
            active: true,
          },
        ],
      }}
    >
      <ProjectProvider
        projects={projects}
        total={total}
        allPartnerUsers={allPartnerUsers}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <ProjectSearchForm />
        <ProjectTable />
      </ProjectProvider>
    </ContentContainer>
  );
}

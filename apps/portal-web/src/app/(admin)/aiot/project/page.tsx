import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import { ListProjectQuery, listProjects } from "@/features/aiot/project";
import { getMyInfo } from "@/features/auth/service";
import { listUsers } from "@/features/user";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { ProjectTable } from "./project-table";
import { ProjectProvider } from "./use-project";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AIoT - 项目列表 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListProjectQuery => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "10",
  });
  return {
    offset,
    limit,
    sort: "-createAt",
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  // 获取数据
  const { result: projects, total } = await listProjects(toQuery(searchParams));

  // 获取当前登录用户信息
  const myInfo = await getMyInfo();
  // 根据当前用户的 scope（partner）查询该 partner 下的所有用户
  const { result: allPartnerUsers } = await listUsers({
    scope: [myInfo.scope],
    limit: 1000,
  });

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "AIoT",
            path: routes.apps.aiot.index.path,
          },
          {
            label: "项目列表",
            active: true,
          },
        ]}
      />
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
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <ProjectTable />
        </div>
      </ProjectProvider>
    </div>
  );
}

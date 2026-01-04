import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getMyInfo } from "@/features/auth";
import type { ListUsersQuery } from "@/features/user";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import {
  getNamespaceByIdOrNs,
  listAllNamespaces,
  listAllUsers,
} from "./action";
import { NamespaceTree } from "./namespace-tree";
import { PartnerProfileProvider } from "./use-partner-profile";
import { UserTable } from "./user-table";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "用户管理 - Portal",
};

async function PartnerProfilePage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const myInfo = await getMyInfo();

  if (!myInfo) {
    return notFound();
  }

  // 获取命名空间数据
  const [{ data: scope }, { data: namespaces = [] }] = await Promise.all([
    getNamespaceByIdOrNs(myInfo.scope),
    listAllNamespaces(myInfo.scope),
  ]);

  const allNamespaces = scope ? [scope, ...namespaces] : namespaces;

  // 处理过滤参数
  const showSub = searchParams.showSub !== "false";
  const filterNs = showSub
    ? (searchParams.nsScope as string) || myInfo.scope
    : (searchParams.ns as string) || myInfo.scope;

  // 构建查询参数
  const { limit, offset } = parsePaginationParams(searchParams);
  const query: ListUsersQuery = {
    offset,
    limit,
    ...searchParams,
    ns: showSub ? undefined : [filterNs],
    ns_scope: showSub ? [filterNs] : undefined,
  };

  // 获取用户数据
  const usersResp = await listAllUsers(query);

  // 处理排序参数
  const sortParam = Array.isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "我的企业",
            path: routes.apps.partnerProfile.info.path,
          },
          {
            label: "用户管理",
            active: true,
          },
        ],
      }}
    >
      <PartnerProfileProvider
        filterNs={filterNs}
        myInfo={myInfo}
        namespaces={allNamespaces}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={sortParam}
        total={usersResp.data?.total || 0}
        users={usersResp.data?.result || []}
      >
        <div
          className="bg-card border-border shadow-card flex h-full min-h-0 overflow-hidden rounded-lg border-[0.5px]"
          data-cy="organization-table"
        >
          <NamespaceTree className="border-border w-[240px] shrink-0 overflow-y-auto border-r" />
          <div className="flex min-w-0 flex-1 flex-col">
            <UserTable />
          </div>
        </div>
      </PartnerProfileProvider>
    </ContentContainer>
  );
}

export default PartnerProfilePage;

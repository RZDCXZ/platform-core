import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { getLoginUserInfo } from "@/app/action";
import { PageTitle } from "@/components/page-title";
import type { ListUsersQuery } from "@/features/user";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import {
  getNamespaceByIdOrNs,
  listAllNamespaces,
  listAllUsers,
} from "./action";
import { DeleteNamespaceDialog } from "./delete-namespace-dialog";
import { DeleteUserDialog } from "./delete-user-dialog";
import { PartnerProfileCard } from "./partner-profile-card";
import { PartnerProfileProvider } from "./use-partner-profile";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "用户管理 - Portal",
};

const toQuery = (
  searchParams: SearchParamsType,
  filterNs: string,
  showSub: boolean,
): ListUsersQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    ns: showSub ? undefined : [filterNs],
    ns_scope: showSub ? [filterNs] : undefined,
  };
};

async function PartnerProfilePage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: myInfo } = await getLoginUserInfo();
  if (!myInfo) {
    return notFound();
  }

  const { data: scope } = await getNamespaceByIdOrNs(myInfo.scope);
  const { data: namespaces = [] } = await listAllNamespaces(myInfo.scope);

  // 设置过滤的命名空间和显示范围
  const showSub =
    searchParams.showSub === undefined ? true : searchParams.showSub === "true";

  const filterNs = showSub
    ? (searchParams.nsScope as string) || myInfo.scope
    : (searchParams.ns as string) || myInfo.scope;

  // 获取用户数据
  const usersResp = await listAllUsers(
    toQuery(searchParams, filterNs, showSub),
  );

  const allNamespaces = lodash.concat(scope || [], namespaces);

  // 处理排序参数
  let sortParam: string | undefined;
  if (searchParams.sort) {
    if (Array.isArray(searchParams.sort)) {
      sortParam = searchParams.sort[0];
    } else {
      sortParam = searchParams.sort;
    }
  }

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "我的企业",
            path: routes.apps.partnerProfile.info.path,
          },
          {
            label: "用户管理",
            active: true,
          },
        ]}
      />

      <PartnerProfileProvider
        filterNs={
          (searchParams.ns as string) ||
          (searchParams.nsScope as string) ||
          myInfo.scope
        }
        myInfo={myInfo}
        namespaces={allNamespaces}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={sortParam}
        total={usersResp.data?.total || 0}
        users={usersResp.data?.result || []}
      >
        <PartnerProfileCard />
        <DeleteUserDialog />
        <DeleteNamespaceDialog />
      </PartnerProfileProvider>
    </div>
  );
}

export default PartnerProfilePage;

import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import type {
  ListAccessPolicyQuery,
  AccessPolicy,
} from "@/features/access-policy";
import { listAccessPolicies } from "@/features/access-policy/service";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { AccessPolicySearch } from "./access-policy-search";
import { AccessPolicyTable } from "./access-policy-table";
import { CreateAccessPolicyModal } from "./create-access-policy";
import { AccessPolicyProvider } from "./use-access-policy";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "访问策略配置 - 访问策略 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListAccessPolicyQuery => {
  const pageIndex = Number(searchParams.pageIndex) || 0;
  const pageSize = Number(searchParams.pageSize) || 10;
  const limit = pageSize;
  const offset = pageIndex * pageSize;

  const { scopeLevel, scope, ...rest } = searchParams;

  let scopes: string[] | undefined;
  if (typeof scopeLevel === "string" && scopeLevel) {
    if (typeof scope === "string" && scope) {
      scopes = [`${scopeLevel}:${scope}`];
    } else {
      scopes = [`${scopeLevel}:`];
    }
  }

  return {
    offset,
    limit,
    sort: "-updateAt",
    populate: true, // 启用资源信息填充
    scopePopulate: true, // 启用范围信息填充
    ...rest,
    scopes,
  };
};

export default async function AccessPolicyListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const accessPoliciesResp = await listAccessPolicies(toQuery(searchParams));
  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "访问策略配置",
            path: routes.apps.apc.index.path,
          },
          {
            label: "访问策略",
            active: true,
          },
        ],
      }}
    >
      <AccessPolicyProvider
        accessPolicies={(accessPoliciesResp.result as AccessPolicy[]) || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={accessPoliciesResp.total || 0}
      >
        <AccessPolicySearch />
        <AccessPolicyTable />
        <CreateAccessPolicyModal />
      </AccessPolicyProvider>
    </ContentContainer>
  );
}

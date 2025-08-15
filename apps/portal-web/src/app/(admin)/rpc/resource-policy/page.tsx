import { lodash } from "@repo/ts-utils/lodash";

import { PageTitle } from "@/components/page-title";
import type {
  ListResourcePolicyQuery,
  ResourcePolicy,
} from "@/features/resource-policy";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listResourcePolicyAction } from "./action";
import { CreateResourcePolicyModal } from "./create-resource-policy";
import { DeleteResourcePolicyModal } from "./delete-resource-policy";
import { ResourcePolicySearch } from "./resource-policy-search";
import { ResourcePolicyTable } from "./resource-policy-table";
import { ResourcePolicyProvider } from "./use-resource-policy";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "资源访问策略配置 - 资源访问策略 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListResourcePolicyQuery => {
  const pageIndex = Number(searchParams.pageIndex) || 0;
  const pageSize = Number(searchParams.pageSize) || 10;
  const limit = pageSize;
  const offset = pageIndex * pageSize;

  const { scope, ...rest } = searchParams;

  return {
    offset,
    limit,
    scopePopulate: true, // 启用合作伙伴信息填充
    scopes: scope ? [`PARTNER:${scope as string}`] : undefined,
    ...rest,
  };
};

export default async function ResourcePolicyListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const resourcePoliciesResp = await listResourcePolicyAction(
    toQuery(searchParams),
  );

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "资源访问策略配置",
            path: routes.apps.rpc.index.path,
          },
          {
            label: "资源访问策略",
            active: true,
          },
        ]}
      />

      <ResourcePolicyProvider
        resourcePolicies={
          (resourcePoliciesResp.data?.result as ResourcePolicy[]) || []
        }
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={resourcePoliciesResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <ResourcePolicySearch />
          <ResourcePolicyTable />
          <CreateResourcePolicyModal />
          <DeleteResourcePolicyModal />
        </div>
      </ResourcePolicyProvider>
    </div>
  );
}

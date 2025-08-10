import { lodash } from "@repo/ts-utils/lodash";

import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { ResourcePolicyTable } from "./resource-policy-table";
import { ResourcePolicyProvider } from "./use-resource-policy";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "资源访问策略配置 - 资源访问策略 - Portal",
};

export default async function LicensePage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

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
        resourcePolicies={[]}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={0}
      >
        <ResourcePolicyTable />
      </ResourcePolicyProvider>
    </div>
  );
}

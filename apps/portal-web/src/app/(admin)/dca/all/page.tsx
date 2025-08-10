import { lodash } from "@repo/ts-utils/lodash";

import {
  listAllUsersByPartner,
  listDigitalContentDraftsAction,
} from "@/app/(admin)/dca/action";
import { DcaSearch } from "@/app/(admin)/dca/components/dca-search";
import { DcaTable } from "@/app/(admin)/dca/components/dca-table";
import { DcaProvider } from "@/app/(admin)/dca/context";
import { PageTitle } from "@/components/page-title";
import type { ListDigitalContentDraftQuery } from "@/features/digital-content-draft";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "数字内容评审 - 全部评审",
};

const toQuery = (
  searchParams: SearchParamsType,
): ListDigitalContentDraftQuery => {
  const pageIndex = Number(searchParams.pageIndex) || 0;
  const pageSize = Number(searchParams.pageSize) || 50; // 默认50条/页
  const limit = pageSize;
  const offset = pageIndex * pageSize;
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
  };
};

export default async function DcdListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  // 获取数字内容评审数据
  const digitalContentDraftRes = await listDigitalContentDraftsAction(
    toQuery(searchParams),
  );

  // 获取可用的评审人列表，即 partner 下的用户列表
  const { data: users } = await listAllUsersByPartner({});

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容评审",
            path: routes.apps.dca.index.path,
          },
          {
            label: "全部评审",
            active: true,
          },
        ]}
      />
      <DcaProvider
        digitalContentDrafts={digitalContentDraftRes.data?.result ?? []}
        users={users?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 50}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={digitalContentDraftRes.data?.total ?? 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <DcaSearch />
          <DcaTable />
        </div>
      </DcaProvider>
    </div>
  );
}

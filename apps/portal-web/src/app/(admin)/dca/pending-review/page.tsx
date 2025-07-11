import { lodash } from "@repo/ts-utils/lodash";
import { redirect } from "next/navigation";

import { PendingReviewProvider } from "@/app/(admin)/dca/pending-review/use-pending-review";
import { getLoginUserInfo } from "@/app/action";
import { PageTitle } from "@/components/page-title";
import {
  DigitalContentDraftDefaultStatus,
  type ListDigitalContentDraftQuery,
} from "@/features/digital-content-draft";
import { generateQueryString } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { listDigitalContentDraftsAction } from "./action";
import { PendingReviewDetailDrawerContainer } from "./pending-review-detail-drawer-container";
import PendingReviewSearch from "./pending-review-search";
import { PendingReviewTable } from "./pending-review-table";

export const dynamic = "force-dynamic";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "数字内容评审 - 待我评审",
};

const toQuery = (
  searchParams: SearchParamsType,
  meId: string,
): ListDigitalContentDraftQuery => {
  const pageIndex = Number(searchParams.pageIndex) || 0;
  const pageSize = Number(searchParams.pageSize) || 50;
  const limit = pageSize;
  const offset = pageIndex * pageSize;
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
    ...(!searchParams.status && {
      status: [
        DigitalContentDraftDefaultStatus.PENDING,
        DigitalContentDraftDefaultStatus.ASSIGNED,
      ],
    }),
    assignTo: meId,
  };
};

export default async function DcdListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const me = await getLoginUserInfo();
  if (!searchParams.status) {
    const paramsObj = {
      ...searchParams,
      status: [
        DigitalContentDraftDefaultStatus.PENDING,
        DigitalContentDraftDefaultStatus.ASSIGNED,
      ],
      assignTo: me.data?.id ?? "",
    };
    const queryString = generateQueryString(paramsObj);
    redirect(`?${queryString}`);
  }
  // 获取数字内容评审数据
  const digitalContentDraftRes = await listDigitalContentDraftsAction(
    toQuery(searchParams, me.data?.id ?? ""),
  );

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容评审",
            active: true,
          },
          {
            label: "待我评审",
            active: true,
          },
        ]}
        title="数字内容评审"
      />

      <PendingReviewProvider
        digitalContentDrafts={digitalContentDraftRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 50}
        assignTo={me.data?.id ?? ""}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={digitalContentDraftRes.data?.total ?? 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <PendingReviewSearch />
          <PendingReviewTable />
          <PendingReviewDetailDrawerContainer />
        </div>
      </PendingReviewProvider>
    </div>
  );
}

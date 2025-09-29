import { isArray } from "lodash";

import {
  listDigitalContentDraftsAction,
  suggestTagsAction,
} from "@/app/(admin)/dca/action";
import { DcaSearch } from "@/app/(admin)/dca/components/dca-search";
import { DcaTable } from "@/app/(admin)/dca/components/dca-table";
import { DcaProvider } from "@/app/(admin)/dca/context";
import { PageTitle } from "@/components/page-title";
import { getMyInfo } from "@/features/auth";
import {
  DigitalContentDraftDefaultStatus,
  DigitalContentDraftStatus,
  digitalContentDraftStatusUiList,
  type ListDigitalContentDraftQuery,
} from "@/features/digital-content-draft";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "数字内容评审 - 待我评审",
};

const toQuery = (
  searchParams: SearchParamsType,
): ListDigitalContentDraftQuery => {
  const { status: _status, pageIndex, pageSize, ...rest } = searchParams;
  const limit = Number(pageSize) || 50;
  const offset = (Number(pageIndex) || 0) * limit;
  let status: DigitalContentDraftStatus[] | undefined;
  if (
    !_status ||
    !_status.length ||
    (Array.isArray(_status) && _status.every((s) => !s))
  ) {
    status = [
      DigitalContentDraftDefaultStatus.PENDING,
      DigitalContentDraftDefaultStatus.ASSIGNED,
    ];
  } else {
    const allStatus = digitalContentDraftStatusUiList.map(
      (item) => item.value,
    ) as DigitalContentDraftStatus[];
    Array.isArray(_status)
      ? (status = (_status as DigitalContentDraftStatus[]).filter((s) =>
          allStatus.includes(s),
        ))
      : _status === "ALL"
        ? (status = undefined)
        : (status = [_status as DigitalContentDraftStatus]);
  }
  return {
    ...rest,
    offset,
    limit,
    sort: "-createAt",
    status,
  };
};

export default async function DcdListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const me = await getMyInfo();

  // 获取数字内容评审数据
  const digitalContentDraftRes = await listDigitalContentDraftsAction({
    ...toQuery(searchParams),
    assignTo: me.id ?? "",
    withAudioTrack: true,
  });

  // 获取标签
  const tags = (await suggestTagsAction()).data ?? [];

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容评审",
            path: routes.apps.dca.index.path,
          },
          {
            label: "待我评审",
            active: true,
          },
        ]}
      />
      <DcaProvider
        digitalContentDrafts={digitalContentDraftRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 50}
        assignTo={me.id ?? ""}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={digitalContentDraftRes.data?.total ?? 0}
        defaultStatus={[
          DigitalContentDraftDefaultStatus.PENDING,
          DigitalContentDraftDefaultStatus.ASSIGNED,
        ]}
        showAssignTo={false}
        tags={tags}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <DcaSearch pageType="pending-review" />
          <DcaTable />
        </div>
      </DcaProvider>
    </div>
  );
}

import { isArray } from "lodash";

import {
  listAllUsersByPartner,
  listDigitalContentDraftsAction,
  suggestTagsAction,
} from "@/app/(admin)/dca/action";
import { DcaSearch } from "@/app/(admin)/dca/components/dca-search";
import { DcaTable } from "@/app/(admin)/dca/components/dca-table";
import { DcaProvider } from "@/app/(admin)/dca/context";
import { PageTitle } from "@/components/page-title";
import {
  DigitalContentDraftAllDefaultStatus,
  type ListDigitalContentDraftQuery,
  DigitalContentDraftSearchStatus,
  digitalContentDraftStatusSearchUiList,
} from "@/features/digital-content-draft";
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
  const { status: _status, pageIndex, pageSize, ...rest } = searchParams;
  const limit = Number(pageSize) || 50;
  const offset = (Number(pageIndex) || 0) * limit;
  let status: DigitalContentDraftSearchStatus[] | undefined;
  if (
    !_status ||
    !_status.length ||
    (Array.isArray(_status) && _status.every((s) => !s))
  ) {
    status = [DigitalContentDraftAllDefaultStatus.EMTPY];
  } else {
    const allStatus = digitalContentDraftStatusSearchUiList.map(
      (item) => item.value,
    ) as DigitalContentDraftSearchStatus[];
    Array.isArray(_status)
      ? (status = (_status as DigitalContentDraftSearchStatus[]).filter((s) =>
          allStatus.includes(s),
        ))
      : _status === "ALL"
        ? (status = undefined)
        : (status = [_status as DigitalContentDraftSearchStatus]);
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

  // 获取数字内容评审数据
  const digitalContentDraftRes = await listDigitalContentDraftsAction({
    ...toQuery(searchParams),
    withAudioTrack: true,
  });

  // 获取标签
  const tags = (await suggestTagsAction()).data ?? [];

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
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={digitalContentDraftRes.data?.total ?? 0}
        defaultStatus={[DigitalContentDraftAllDefaultStatus.EMTPY]}
        tags={tags}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <DcaSearch />
          <DcaTable canReset={true} />
        </div>
      </DcaProvider>
    </div>
  );
}

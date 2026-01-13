import Link from "next/link";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import {
  getAccountCardsInfo,
  listAchievementProgressesAction,
} from "@/app/(admin)/sn-lookup/action";
import { AchievementProgressesTable } from "@/app/(admin)/sn-lookup/components/achievement-progresses-table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "账号检索 - 用户成就记录 - Portal",
};

async function AccountAchievementsPage(props: {
  params: Promise<{ account: string }>;
  searchParams: Promise<SearchParamsType>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { account } = params;
  const { userInfo } = (await getAccountCardsInfo(account)).data || {};

  const { limit, offset } = parsePaginationParams(searchParams);
  const pageIndex = Number(searchParams.pageIndex ?? 0);
  const pageSize = Number(searchParams.pageSize ?? 20);

  const {
    data: { result: achievementProgresses, total } = {
      result: [],
      total: 0,
    },
  } = await listAchievementProgressesAction(account, {
    limit,
    offset,
  });

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "信息检索",
            path: routes.apps.snLookup.index.path,
          },
          {
            label: "账号搜索",
            path: routes.apps.snLookup.account.index.path,
          },
          {
            label: `用户: ${userInfo?.user?.phone}`,
            active: true,
          },
        ],
      }}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-y-6">
        <Tabs
          defaultValue="achievements"
          className="bg-card !h-10 !min-h-10 flex-shrink-0 justify-center overflow-hidden rounded-lg !border !px-4 shadow-sm"
        >
          <TabsList className="bg-card !p-0">
            <TabsTrigger
              value="base-info"
              asChild
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              <Link
                href={routes.apps.snLookup.account.baseInfo.path(account)}
              >
                基本信息
              </Link>
            </TabsTrigger>
            <TabsTrigger
              value="checkin"
              asChild
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              <Link href={routes.apps.snLookup.account.checkin.path(account)}>
                用户打卡记录
              </Link>
            </TabsTrigger>
            <TabsTrigger
              value="achievements"
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              用户成就记录
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              asChild
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              <Link href={routes.apps.snLookup.account.log.path(account)}>
                日志
              </Link>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <AchievementProgressesTable
          data={achievementProgresses || []}
          total={total}
          pageSize={pageSize}
          pageIndex={pageIndex}
        />
      </div>
    </ContentContainer>
  );
}

export default AccountAchievementsPage;


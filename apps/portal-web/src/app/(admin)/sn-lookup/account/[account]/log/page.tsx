import Link from "next/link";

import {
  getAccountCardsInfo,
  listAccountLogsAction,
} from "@/app/(admin)/sn-lookup/action";
import { LogAccountTable } from "@/app/(admin)/sn-lookup/components/log-account-table.tsx";
import { LogFilter } from "@/app/(admin)/sn-lookup/components/log-filter";
import { toLogQuery } from "@/app/(admin)/sn-lookup/helper";
import { LogProvider } from "@/app/(admin)/sn-lookup/use-log";
import { PageTitle } from "@/components/page-title";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { settings } from "@/config";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "账号检索 - 日志 - Portal",
};

async function AccountLogPage(props: {
  params: Promise<{ account: string }>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { account } = params;
  const { userInfo } = (await getAccountCardsInfo(account)).data || {};
  const { data: { deviceLogs, localDateTime } = { deviceLogs: [] } } =
    await listAccountLogsAction({
      ...toLogQuery(searchParams, {
        userId: account,
      }),
    });

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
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
        ]}
      />

      <div className="flex min-h-0 flex-1 flex-col gap-y-6">
        <Tabs
          defaultValue="logs"
          className="bg-card !h-10 !min-h-10 flex-shrink-0 justify-center overflow-hidden rounded-lg !border !px-4 shadow-sm"
        >
          <TabsList className="bg-card !p-0">
            <TabsTrigger
              value="base-info"
              asChild
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              <Link
                href={routes.apps.snLookup.account.baseInfo.path(
                  params.account,
                )}
              >
                基本信息
              </Link>
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              日志
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <LogProvider
          adminWebEndpoint={settings.adminWeb.endpoint}
          userId={account}
          localDateTime={localDateTime}
          deviceLogs={deviceLogs}
        >
          <div className="flex min-h-0 flex-1 flex-col gap-y-6">
            <LogFilter />
            <LogAccountTable />
          </div>
        </LogProvider>
      </div>
    </div>
  );
}

export default AccountLogPage;

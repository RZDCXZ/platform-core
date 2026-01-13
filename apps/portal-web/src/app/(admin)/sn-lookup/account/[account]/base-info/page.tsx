import Link from "next/link";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getAccountCardsInfo } from "@/app/(admin)/sn-lookup/action";
import { DeviceGiftCardForAccount } from "@/app/(admin)/sn-lookup/components/device-gift-card.account";
import { FigurineCard } from "@/app/(admin)/sn-lookup/components/figurine-card";
import { PaymentCard } from "@/app/(admin)/sn-lookup/components/payment.card";
import { UserInfoCard } from "@/app/(admin)/sn-lookup/components/user-info.card";
import { VirtualDevicesCard } from "@/app/(admin)/sn-lookup/components/virtual-device-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "账号检索 - 基本信息 - Portal",
};

async function AccountBaseInfoPage(props: {
  params: Promise<{ account: string }>;
}) {
  const params = await props.params;
  const { account } = params;
  const { userInfo, paymentsInfo, deviceGiftCardInfo, figurineCardsInfo, virtualDevicesInfo } =
    (await getAccountCardsInfo(account)).data || {};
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
      <div className="w-full space-y-6">
        <Tabs
          defaultValue="base-info"
          className="bg-card !h-10 !min-h-10 justify-center overflow-hidden rounded-lg !border !px-4 shadow-sm"
        >
          <TabsList className="bg-card !p-0">
            <TabsTrigger
              value="base-info"
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              基本信息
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
              asChild
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              <Link href={routes.apps.snLookup.account.achievements.path(account)}>
                用户成就记录
              </Link>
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
        <div className="flex w-full flex-wrap items-start gap-6">
          <UserInfoCard info={userInfo} />
          <VirtualDevicesCard virtualDevices={virtualDevicesInfo} />
          <PaymentCard payments={paymentsInfo} />
          <DeviceGiftCardForAccount deviceGiftCardInfo={deviceGiftCardInfo} />
          <FigurineCard figurineCardInfo={figurineCardsInfo} />
        </div>
      </div>
    </ContentContainer>
  );
}

export default AccountBaseInfoPage;

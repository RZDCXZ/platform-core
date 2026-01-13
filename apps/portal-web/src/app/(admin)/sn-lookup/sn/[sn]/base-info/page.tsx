import Link from "next/link";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getAllCardInfo } from "@/app/(admin)/sn-lookup/action";
import { AIoTStateCard } from "@/app/(admin)/sn-lookup/components/aiot-state.card";
import { AIoTCard } from "@/app/(admin)/sn-lookup/components/aiot.card";
import { CharacterCard } from "@/app/(admin)/sn-lookup/components/character.card";
import { DeviceGiftCard } from "@/app/(admin)/sn-lookup/components/device-gift-card";
import { DeviceCard } from "@/app/(admin)/sn-lookup/components/device.card";
import { PaymentCard } from "@/app/(admin)/sn-lookup/components/payment.card";
import { ProductCard } from "@/app/(admin)/sn-lookup/components/product.card";
import { SnCard } from "@/app/(admin)/sn-lookup/components/sn.card";
import { UserCard } from "@/app/(admin)/sn-lookup/components/user.card";
import { VirtualDeviceCard } from "@/app/(admin)/sn-lookup/components/virtual-device-card.tsx";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SN 检索 - Portal",
};

async function SnBaseInfoPage(props: { params: Promise<{ sn: string }> }) {
  const params = await props.params;
  const { data } = await getAllCardInfo(params.sn);

  const {
    deviceInfo,
    gearInfo,
    productInfo,
    gearStateResult,
    charactorInfo,
    paymentsInfo,
    userInfo,
    snInfo,
    deviceGiftCardInfo,
    virtualDevice,
  } = data || {};

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "SN 检索",
            path: routes.apps.snLookup.sn.index.path,
          },
          {
            label: `设备 ${params.sn.slice(-6)}`,
            path: routes.apps.snLookup.sn.baseInfo.path(params.sn),
          },
          {
            label: "基本信息",
            active: true,
          },
        ],
      }}
    >
      <div className="space-y-6">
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
              <Link href={routes.apps.snLookup.sn.checkin.path(params.sn)}>
                设备打卡记录
              </Link>
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              asChild
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              <Link href={routes.apps.snLookup.sn.log.path(params.sn)}>
                日志
              </Link>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-wrap items-start gap-6">
          <SnCard snInfo={snInfo} />
          <DeviceCard deviceInfo={deviceInfo} />
          <AIoTCard gearInfo={gearInfo} />
          <AIoTStateCard gearStateResult={gearStateResult} />
          <ProductCard productInfo={productInfo} />
          <UserCard userInfo={userInfo} />
          <CharacterCard virtualDeviceWithChar={charactorInfo} />
          <PaymentCard payments={paymentsInfo} />
          <DeviceGiftCard deviceGiftCardInfo={deviceGiftCardInfo} />
          <VirtualDeviceCard virtualDevice={virtualDevice} />
        </div>
      </div>
    </ContentContainer>
  );
}

export default SnBaseInfoPage;

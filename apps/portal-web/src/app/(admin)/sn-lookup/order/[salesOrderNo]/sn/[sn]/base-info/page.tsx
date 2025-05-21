import Link from "next/link";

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
import { PageContainer } from "@/components/page-container";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SN 检索 - Portal",
};

async function SnBaseInfoPage(props: {
  params: Promise<{ salesOrderNo: string; sn: string }>;
}) {
  const params = await props.params;
  const { data } = await getAllCardInfo(params.sn);

  const {
    snInfo,
    deviceInfo,
    gearInfo,
    productInfo,
    charactorInfo,
    paymentsInfo,
    userInfo,
    gearStateResult,
    deviceGiftCardInfo,
  } = data || {};

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "SN 检索",
          path: routes.apps.snLookup.sn.index.path,
        },
        {
          label: `设备 ${params.sn.slice(-6)}`,
          active: true,
        },
        {
          label: "基本信息",
          active: true,
        },
      ]}
      contentClassName="bg-[#F2F5F8] p-0!"
      title={`设备 SN: ${params.sn}`}
    >
      <div className="space-y-6">
        <Tabs defaultValue="base-info" className="w-fit">
          <TabsList>
            <TabsTrigger value="base-info">基本信息</TabsTrigger>
            <TabsTrigger value="logs" asChild>
              <Link
                href={routes.apps.snLookup.order.sn.log.path(
                  params.salesOrderNo,
                  params.sn,
                )}
              >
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
        </div>
      </div>
    </PageContainer>
  );
}

export default SnBaseInfoPage;

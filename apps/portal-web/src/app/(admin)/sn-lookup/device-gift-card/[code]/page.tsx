import { getDeviceGiftCardByCode } from "@/app/(admin)/sn-lookup/action";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { DeviceGiftCardInfo } from "./device-gift-card-info";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "设备礼品卡检索 - 基本信息 - Portal",
};

export default async function DeviceGiftCardResultPage(props: {
  params: Promise<{ code: string }>;
}) {
  const params = await props.params;
  const { code } = params;

  const { data } = await getDeviceGiftCardByCode(code);

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "信息检索",
          path: routes.apps.snLookup.index.path,
        },
        {
          label: "设备礼品卡检索",
          path: routes.apps.snLookup.deviceGiftCard.index.path,
        },
        { label: `设备礼品卡：${code}`, active: true },
      ]}
      className="h-full"
    >
      <DeviceGiftCardInfo data={data?.deviceGiftCardInfo || []} />
    </PageContainer>
  );
}

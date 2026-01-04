import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getDeliveryRecordAction } from "@/app/(admin)/mpm/delivery-record/action";
import { withKey } from "@/app/(admin)/mpm/utils";
import { NakedCard } from "@/components/card-container";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { DeliveryRecordInfo } from "./delivery-record-info";
import { DeliveryRecordMessages } from "./delivery-record-messages";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息与推送管理 - 投递记录 - Portal",
};

export default async function Page(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParamsType>;
}) {
  const { id } = await props.params;
  const { key } = await props.searchParams;
  const projectKey = (Array.isArray(key) ? key[0] : key) || undefined;

  const { data: deliveryRecord, success } = await getDeliveryRecordAction(id);
  if (!deliveryRecord || !success) {
    notFound();
  }
  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        showBack: true,
        breadCrumbItems: [
          {
            label: "消息与推送管理",
            path: withKey(routes.apps.mpm.index.path, projectKey),
          },
          {
            label: "投递记录",
            path: withKey(
              routes.apps.mpm.deliveryRecord.index.path,
              projectKey,
            ),
          },
          {
            label: "查看投递记录",
            active: true,
          },
        ],
      }}
    >
      <NakedCard className="bg-card flex size-full min-h-0 flex-row">
        <DeliveryRecordInfo deliveryRecord={deliveryRecord} />
        <DeliveryRecordMessages deliveryRecord={deliveryRecord} />
      </NakedCard>
    </ContentContainer>
  );
}

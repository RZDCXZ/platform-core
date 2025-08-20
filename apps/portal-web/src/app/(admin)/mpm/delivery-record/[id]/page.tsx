import { notFound } from "next/navigation";

import { getDeliveryRecordAction } from "@/app/(admin)/mpm/delivery-record/action";
import { NakedCard } from "@/components/card-container";
import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import { DeliveryRecordInfo } from "./delivery-record-info";
import { DeliveryRecordMessages } from "./delivery-record-messages";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息与推送管理 - 投递记录 - Portal",
};

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const { data: deliveryRecord, success } = await getDeliveryRecordAction(id);
  if (!deliveryRecord || !success) {
    notFound();
  }
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "消息与推送管理",
            path: routes.apps.mpm.index.path,
          },
          {
            label: "投递记录",
            path: routes.apps.mpm.deliveryRecord.index.path,
          },
          {
            label: "查看投递记录",
            active: true,
          },
        ]}
        showBack={true}
      />
      <NakedCard className="bg-card flex size-full flex-row overflow-hidden">
        <DeliveryRecordInfo deliveryRecord={deliveryRecord} />
        <DeliveryRecordMessages deliveryRecord={deliveryRecord} />
      </NakedCard>
    </div>
  );
}

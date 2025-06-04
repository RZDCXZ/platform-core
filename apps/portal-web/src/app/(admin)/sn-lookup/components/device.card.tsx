import { PackageOpen } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import {
  type Device,
  toDeviceStatusText,
  toDeviceStockStatusText,
} from "@/features/device";
import { toStockTxnOutboundTypeText } from "@/features/stock";

import { ContentCard } from "./content.card";

function DeviceCard({ deviceInfo }: { deviceInfo: Device | undefined }) {
  const salesStatusText = deviceInfo?.status
    ? toDeviceStatusText(deviceInfo.status)
    : undefined;
  const stockStatusText = deviceInfo?.stockState?.status
    ? toDeviceStockStatusText(deviceInfo.stockState.status)
    : undefined;
  const outboundTypeText = deviceInfo?.stockState?.outboundType
    ? toStockTxnOutboundTypeText(deviceInfo.stockState.outboundType)
    : undefined;
  return (
    <ContentCard>
      <Description>
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="设备状态"
        />
        {deviceInfo ? (
          <DescriptionContent className="flex h-[300px] flex-col gap-6 p-5">
            <DescriptionItem label="销售状态">
              {salesStatusText || "--"}
            </DescriptionItem>
            <DescriptionItem label="库存状态">
              {stockStatusText || "--"}
            </DescriptionItem>
            <DescriptionItem label="出库类型">
              {outboundTypeText || "--"}
            </DescriptionItem>
          </DescriptionContent>
        ) : (
          <div className="text-foreground/60 gap-4.5 min-h-75 flex flex-col items-center justify-center">
            <PackageOpen size={24} />
            暂无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { DeviceCard };

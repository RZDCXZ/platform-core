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
        <DescriptionTitle title="设备状态" />
        {deviceInfo ? (
          <DescriptionContent>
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
          <div className="flex min-h-40 items-center justify-center">
            无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { DeviceCard };

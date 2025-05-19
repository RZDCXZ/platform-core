"use client";

import { formatTime, toFriendlyTimeFormat } from "@repo/ts-utils/helpers";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import type { Gear } from "@/features/gear/type";

import { ContentCard } from "./content.card";
import { useIpModal } from "./ip-modal";

function AIoTCard({ gearInfo }: { gearInfo: Gear | undefined }) {
  const { handleIpClick, IpModalComponent } = useIpModal();

  return (
    <ContentCard>
      <Description>
        <DescriptionTitle title="AIoT 基本信息" />
        {gearInfo ? (
          <DescriptionContent>
            <DescriptionItem label="激活时间">
              {gearInfo.firstSeenAt
                ? formatTime(gearInfo.firstSeenAt, "YYYY-MM-DD HH:mm:ss")
                : "--"}
            </DescriptionItem>
            <DescriptionItem label="激活IP">
              {gearInfo.firstSeenIp ? (
                <span
                  className="cursor-pointer text-blue-500"
                  onClick={() => {
                    if (gearInfo.firstSeenIp) {
                      handleIpClick(gearInfo.firstSeenIp);
                    }
                  }}
                >
                  {gearInfo.firstSeenIp}
                </span>
              ) : (
                "--"
              )}
            </DescriptionItem>
            <DescriptionItem label="最后活跃时间">
              {gearInfo.lastSeenAt
                ? toFriendlyTimeFormat(gearInfo.lastSeenAt, {
                    unit: "day",
                    length: 30,
                  })
                : "--"}
            </DescriptionItem>
            <DescriptionItem label="最后活跃IP">
              {gearInfo.lastSeenIp ? (
                <span
                  className="cursor-pointer text-blue-500"
                  onClick={() => {
                    if (gearInfo.lastSeenIp) {
                      handleIpClick(gearInfo.lastSeenIp);
                    }
                  }}
                >
                  {gearInfo.lastSeenIp}
                </span>
              ) : (
                "--"
              )}
            </DescriptionItem>
          </DescriptionContent>
        ) : (
          <div className="flex min-h-40 items-center justify-center">
            无数据
          </div>
        )}
      </Description>
      {IpModalComponent}
    </ContentCard>
  );
}

export { AIoTCard };

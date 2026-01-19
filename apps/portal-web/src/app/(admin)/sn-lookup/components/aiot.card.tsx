"use client";

import { formatTime, msToHMS, toFriendlyTimeFormat } from "@repo/ts-utils/time";
import { PackageOpen } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import type { Gear } from "@/features/aiot/gear";

import { ContentCard } from "./content.card";
import { useIpModal } from "./ip-modal";

interface AIoTCardProps {
  gearInfo: Gear | undefined;
}

function AIoTCard({ gearInfo }: AIoTCardProps) {
  const { handleIpClick, IpModalComponent } = useIpModal();

  return (
    <ContentCard>
      <Description truncate>
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="AIoT 基本信息"
        />
        {gearInfo ? (
          <DescriptionContent className="flex min-h-[300px] flex-col gap-6 p-5">
            <DescriptionItem label="激活时间">
              {gearInfo.firstSeenAt
                ? formatTime(gearInfo.firstSeenAt, "YYYY-MM-DD HH:mm:ss")
                : null}
            </DescriptionItem>
            <DescriptionItem label="激活IP">
              {gearInfo.firstSeenIp ? (
                <span
                  className="text-primary cursor-pointer underline"
                  onClick={() => {
                    if (gearInfo.firstSeenIp) {
                      handleIpClick(gearInfo.firstSeenIp);
                    }
                  }}
                >
                  {gearInfo.firstSeenIp}
                </span>
              ) : null}
            </DescriptionItem>
            <DescriptionItem label="最后活跃时间">
              {gearInfo.lastSeenAt
                ? toFriendlyTimeFormat(gearInfo.lastSeenAt, {
                    unit: "day",
                    length: 30,
                  })
                : null}
            </DescriptionItem>
            <DescriptionItem label="最后活跃IP">
              {gearInfo.lastSeenIpCity ? (
                <span
                  className="text-primary cursor-pointer"
                  onClick={() => {
                    if (gearInfo?.lastSeenIp) {
                      handleIpClick(gearInfo.lastSeenIp);
                    }
                  }}
                >
                  {gearInfo.lastSeenIpCity}
                </span>
              ) : (
                "--"
              )}
            </DescriptionItem>
            <DescriptionItem label="用户对话总时长">
              {typeof gearInfo.chatMilliSec === "number"
                ? msToHMS(gearInfo.chatMilliSec)
                : "--"}
            </DescriptionItem>
          </DescriptionContent>
        ) : (
          <div className="text-foreground/60 gap-4.5 min-h-75 flex flex-col items-center justify-center">
            <PackageOpen size={24} />
            暂无数据
          </div>
        )}
      </Description>
      {IpModalComponent}
    </ContentCard>
  );
}

export { AIoTCard };

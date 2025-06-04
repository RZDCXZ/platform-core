"use client";

import { formatTime, toFriendlyTimeFormat } from "@repo/ts-utils/helpers";
import { PackageOpen } from "lucide-react";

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
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="AIoT 基本信息"
        />
        {gearInfo ? (
          <DescriptionContent className="flex h-[300px] flex-col gap-6 p-5">
            <DescriptionItem label="激活时间">
              {gearInfo.firstSeenAt
                ? formatTime(gearInfo.firstSeenAt, "YYYY-MM-DD HH:mm:ss")
                : "--"}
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
                  className="text-primary cursor-pointer underline"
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

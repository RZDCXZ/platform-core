"use client";
import { getFormattedPhoneNumber } from "@repo/ts-utils/phone";
import { toFriendlyTimeFormat, ymdhms } from "@repo/ts-utils/time";
import { PackageOpen } from "lucide-react";
import Link from "next/link";

import { AccountSearchUserInfoType } from "@/app/(admin)/sn-lookup/action";
import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { routes } from "@/lib/route";

import { ContentCard } from "./content.card";

function UserInfoCard({ info }: { info?: AccountSearchUserInfoType }) {
  const { addSnHistory } = useSnLookup();
  return (
    <ContentCard>
      <Description truncate>
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="用户信息"
        />
        {info ? (
          <DescriptionContent className="flex flex-col gap-6 p-5">
            <DescriptionItem label="注册时间">
              {info?.user?.createAt
                ? toFriendlyTimeFormat(info.user.createAt)
                : null}
            </DescriptionItem>
            <DescriptionItem label="手机号">
              {getFormattedPhoneNumber({
                dialingPrefix: info?.user?.dialingPrefix,
                phone: info?.user?.phone,
              })}
            </DescriptionItem>
            <DescriptionItem label="虚拟设备总数">
              {info.virtualDeviceCount}
            </DescriptionItem>
            <DescriptionItem label="拥有设备">
              {info.gears && info.gears.length ? (
                <div className="flex flex-col gap-1">
                  {info.gears.map((gear) => (
                    <Tooltip key={gear.id}>
                      <TooltipTrigger asChild>
                        <Link
                          className="text-primary w-fit"
                          href={routes.apps.snLookup.sn.baseInfo.path(gear.sn)}
                          onClick={() => addSnHistory(gear.sn)}
                        >
                          {gear.sn}
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent align="end" sideOffset={-8}>
                        查看设备信息
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              ) : null}
            </DescriptionItem>
            <DescriptionItem label="GTM标签">
              {info?.membership?.gtmLabels &&
              info.membership.gtmLabels.length ? (
                <div className="flex flex-wrap items-center justify-start gap-2">
                  {info.membership.gtmLabels.map((label) => (
                    <Badge key={label} className="text-primary bg-primary/10">
                      {label}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </DescriptionItem>
            <DescriptionItem label="会员有效期">
              {info?.membership?.expireAt
                ? ymdhms(info?.membership?.expireAt)
                : null}
            </DescriptionItem>
            <DescriptionItem label="会员注册 IP">
              {info?.user?.registerIp}
            </DescriptionItem>
            <DescriptionItem label="Pal ID">
              {info?.membership?.palId}
            </DescriptionItem>
            <DescriptionItem label="实名制">
              {info?.user?.identity?.verified ? "是" : "否"}
            </DescriptionItem>
            <DescriptionItem label="用户ID">{info?.user?.id}</DescriptionItem>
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

export { UserInfoCard };

"use client";

import { getFormattedPhoneNumber } from "@repo/ts-utils/phone";
import { formatTime, toFriendlyTimeFormat } from "@repo/ts-utils/time";
import { PackageOpen } from "lucide-react";

import type { CardsInfo } from "@/app/(admin)/sn-lookup/action";
import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { ContentCard } from "./content.card";
import { useIpModal } from "./ip-modal";

function UserCard({
  userInfo,
}: {
  userInfo: CardsInfo["userInfo"] | undefined;
}) {
  const { handleIpClick, IpModalComponent } = useIpModal();
  const { user, membership, gearCount, virtualDeviceCount } = userInfo || {};
  const { handleHistoricalSearchAccount, hasViewAccountPermission } =
    useSnLookup();

  // 添加辅助函数处理实名制状态显示
  const getVerificationStatus = () => {
    if (!user?.identity) return "--";
    return user.identity.verified ? "是" : "否";
  };

  return (
    <ContentCard>
      <Description>
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="用户信息"
        />
        {userInfo ? (
          <DescriptionContent className="flex flex-col gap-6 p-5">
            <DescriptionItem label="注册时间">
              {user?.createAt
                ? toFriendlyTimeFormat(user.createAt, {
                    unit: "day",
                    length: 30,
                  })
                : "--"}
            </DescriptionItem>
            <DescriptionItem label="手机号">
              {user?.phone ? (
                hasViewAccountPermission ? (
                  <Button
                    variant="link"
                    className="text-primary hover:text-primary/80 h-auto cursor-pointer p-0 hover:underline"
                    onClick={async () => {
                      try {
                        if (user.phone) {
                          await handleHistoricalSearchAccount(user.phone);
                        }
                      } catch (err) {
                        console.error("账号检索失败:", err);
                      }
                    }}
                  >
                    {getFormattedPhoneNumber({
                      dialingPrefix: user?.dialingPrefix,
                      phone: user?.phone,
                    })}
                  </Button>
                ) : (
                  <span>
                    {getFormattedPhoneNumber({
                      dialingPrefix: user?.dialingPrefix,
                      phone: user?.phone,
                    })}
                  </span>
                )
              ) : (
                <span>--</span>
              )}
            </DescriptionItem>
            <DescriptionItem label="虚拟设备总数">
              {virtualDeviceCount ?? "--"}
            </DescriptionItem>
            <DescriptionItem label="设备总数">
              {gearCount ?? "--"}
            </DescriptionItem>
            <DescriptionItem label="GTM标签">
              {membership?.gtmLabels && membership.gtmLabels.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {membership.gtmLabels.map((label) => (
                    <Badge
                      className="bg-primary/10 text-primary rounded-lg border-none px-3 py-1"
                      key={label}
                      variant="outline"
                    >
                      {label}
                    </Badge>
                  ))}
                </div>
              ) : (
                "--"
              )}
            </DescriptionItem>
            <DescriptionItem label="会员有效期">
              {membership?.expireAt
                ? formatTime(membership.expireAt, "YYYY-MM-DD HH:mm:ss")
                : "--"}
            </DescriptionItem>
            <DescriptionItem label="注册 IP">
              {user?.registerIp ? (
                <span
                  className="cursor-pointer text-blue-500"
                  onClick={() => {
                    if (user.registerIp) {
                      handleIpClick(user.registerIp);
                    }
                  }}
                >
                  {user.registerIp}
                </span>
              ) : (
                "--"
              )}
            </DescriptionItem>
            <DescriptionItem label="实名制">
              {getVerificationStatus()}
            </DescriptionItem>
            <DescriptionItem label="用户ID">{user?.id ?? "--"}</DescriptionItem>
          </DescriptionContent>
        ) : (
          <div className="text-foreground/60 gap-4.5 min-h-50 flex flex-col items-center justify-center">
            <PackageOpen size={24} />
            暂无数据
          </div>
        )}
      </Description>
      {IpModalComponent}
    </ContentCard>
  );
}

export { UserCard };

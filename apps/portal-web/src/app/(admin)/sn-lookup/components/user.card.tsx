"use client";

import {
  formatTime,
  getFormattedPhoneNumber,
  toFriendlyTimeFormat,
} from "@repo/ts-utils/helpers";

import type { CardsInfo } from "@/app/(admin)/sn-lookup/action";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import { Badge } from "@/components/ui/badge";

import { ContentCard } from "./content.card";
import { useIpModal } from "./ip-modal";

function UserCard({
  userInfo,
}: {
  userInfo: CardsInfo["userInfo"] | undefined;
}) {
  const { handleIpClick, IpModalComponent } = useIpModal();
  const { user, membership, gearCount, virtualDeviceCount } = userInfo || {};

  // 添加辅助函数处理实名制状态显示
  const getVerificationStatus = () => {
    if (!user?.identity) return "--";
    return user.identity.verified ? "是" : "否";
  };

  return (
    <ContentCard>
      <Description>
        <DescriptionTitle title="用户信息" />
        {userInfo ? (
          <DescriptionContent>
            <DescriptionItem label="注册时间">
              {user?.createAt
                ? toFriendlyTimeFormat(user.createAt, {
                    unit: "day",
                    length: 30,
                  })
                : "--"}
            </DescriptionItem>
            <DescriptionItem label="手机号">
              {getFormattedPhoneNumber({
                dialingPrefix: user?.dialingPrefix,
                phone: user?.phone,
              })}
            </DescriptionItem>
            <DescriptionItem label="虚拟设备总数">
              {virtualDeviceCount ?? "--"}
            </DescriptionItem>
            <DescriptionItem label="设备总数">
              {gearCount ?? "--"}
            </DescriptionItem>
            <DescriptionItem label="GTM标签">
              {membership?.gtmLabels && membership.gtmLabels.length > 0
                ? membership.gtmLabels.map((label) => (
                    <Badge className="mx-[2px]" key={label} variant="outline">
                      {label}
                    </Badge>
                  ))
                : "--"}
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

export { UserCard };

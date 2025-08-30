"use client";

import { getFormattedPhoneNumber } from "@repo/ts-utils/phone";
import {
  formatTime,
  toFriendlyTimeFormat,
} from "@repo/ts-utils/time";
import { X } from "lucide-react";
import { useState } from "react";

import { type CardsInfo, getUserInfo } from "@/app/(admin)/sn-lookup/action";
import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import { Loading } from "@/components/loading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

import { useIpModal } from "./ip-modal";

interface UserInfoDrawerProps {
  userId?: string;
}

export function UserInfoDrawer({ userId }: UserInfoDrawerProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userInfo, setUserInfo] = useState<CardsInfo["userInfo"] | null>(null);
  const { handleIpClick, IpModalComponent } = useIpModal();
  const { handleHistoricalSearchAccount, hasViewAccountPermission } =
    useSnLookup();

  // 获取用户信息
  const handleOpenDrawer = () => {
    if (userId) {
      setIsLoading(true);
      void getUserInfo(userId)
        .then((res) => {
          if (res.data) {
            setUserInfo(res.data);
          } else {
            setUserInfo(null);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  };

  // 处理 Sheet 状态变化
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      handleOpenDrawer();
    }
  };

  // 添加辅助函数处理实名制状态显示
  const getVerificationStatus = (verified?: boolean) => {
    if (verified === undefined) return "--";
    return verified ? "是" : "否";
  };

  return (
    <>
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetTrigger asChild>
          <span className="text-primary cursor-pointer underline hover:underline">
            {userId ? userId.slice(-6) : "--"}
          </span>
        </SheetTrigger>
        <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[460px] rounded-none">
          <div className="flex h-full flex-col p-0">
            {isLoading ? (
              <div className="flex size-full items-center justify-center">
                <Loading />
              </div>
            ) : (
              <>
                <Description className="">
                  <DescriptionTitle
                    className="bg-transparent! border-border text-foreground/80 border-b px-5 py-4 font-medium"
                    title="所属用户信息"
                  />
                  {userInfo ? (
                    <DescriptionContent className="pl-5">
                      <DescriptionItem label="注册时间">
                        {userInfo.user?.createAt
                          ? toFriendlyTimeFormat(userInfo.user.createAt, {
                            unit: "day",
                            length: 30,
                          })
                          : "--"}
                      </DescriptionItem>
                      <DescriptionItem label="手机号">
                        {userInfo.user?.phone ? (
                          hasViewAccountPermission ? (
                            <Button
                              variant="link"
                              className="text-primary hover:text-primary/80 h-auto cursor-pointer p-0 hover:underline"
                              onClick={async () => {
                                try {
                                  if (userInfo?.user?.phone) {
                                    await handleHistoricalSearchAccount(
                                      userInfo.user.phone,
                                    );
                                  }
                                } catch (err) {
                                  console.error("账号检索失败:", err);
                                }
                              }}
                            >
                              {getFormattedPhoneNumber({
                                dialingPrefix: userInfo.user?.dialingPrefix,
                                phone: userInfo.user?.phone,
                              })}
                            </Button>
                          ) : (
                            <span>
                              {getFormattedPhoneNumber({
                                dialingPrefix: userInfo.user?.dialingPrefix,
                                phone: userInfo.user?.phone,
                              })}
                            </span>
                          )
                        ) : (
                          <span>--</span>
                        )}
                      </DescriptionItem>
                      <DescriptionItem label="虚拟设备总数">
                        {userInfo.virtualDeviceCount}
                      </DescriptionItem>
                      <DescriptionItem label="设备总数">
                        {userInfo.gearCount}
                      </DescriptionItem>
                      <DescriptionItem label="GTM标签">
                        {userInfo.membership?.gtmLabels &&
                          userInfo.membership.gtmLabels.length > 0
                          ? userInfo.membership.gtmLabels.map(
                            (label: string) => (
                              <Badge
                                className="bg-primary/10 text-primary rounded-lg border-none px-3 py-1 text-sm"
                                key={label}
                                variant="outline"
                              >
                                {label}
                              </Badge>
                            ),
                          )
                          : "--"}
                      </DescriptionItem>
                      <DescriptionItem label="会员有效期">
                        {userInfo.membership?.expireAt
                          ? formatTime(
                            userInfo.membership.expireAt,
                            "YYYY-MM-DD HH:mm:ss",
                          )
                          : "--"}
                      </DescriptionItem>
                      <DescriptionItem label="注册 IP">
                        {userInfo.user?.registerIp ? (
                          <span
                            className="text-primary cursor-pointer underline"
                            onClick={() => {
                              if (userInfo.user?.registerIp) {
                                handleIpClick(userInfo.user.registerIp);
                              }
                            }}
                          >
                            {userInfo.user.registerIp}
                          </span>
                        ) : (
                          "--"
                        )}
                      </DescriptionItem>
                      <DescriptionItem label="实名制">
                        {getVerificationStatus(
                          userInfo.user?.identity?.verified,
                        )}
                      </DescriptionItem>
                    </DescriptionContent>
                  ) : (
                    <div className="flex min-h-40 items-center justify-center">
                      无数据
                    </div>
                  )}
                </Description>
                <div className="border-border mt-auto flex justify-end border-t px-5 py-3">
                  <Button
                    className="rounded-lg!"
                    variant="outline"
                    onClick={() => {
                      setOpen(false);
                    }}
                    size="sm"
                  >
                    <X className="size-4" />
                    关闭
                  </Button>
                </div>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
      {IpModalComponent}
    </>
  );
}

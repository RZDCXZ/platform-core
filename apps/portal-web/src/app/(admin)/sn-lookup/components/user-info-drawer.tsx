"use client";

import {
  formatTime,
  getFormattedPhoneNumber,
  toFriendlyTimeFormat,
} from "@repo/ts-utils/helpers";
import { Loading } from "@repo/ui/loading";
import { useState } from "react";

import { type CardsInfo, getUserInfo } from "@/app/(admin)/sn-lookup/action";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";

import { useIpModal } from "./ip-modal";

interface UserInfoDrawerProps {
  userId?: string;
}

export function UserInfoDrawer({ userId }: UserInfoDrawerProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userInfo, setUserInfo] = useState<CardsInfo["userInfo"] | null>(null);
  const { handleIpClick, IpModalComponent } = useIpModal();

  // 获取用户信息
  const handleOpenDrawer = () => {
    setOpen(true);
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

  // 添加辅助函数处理实名制状态显示
  const getVerificationStatus = (verified?: boolean) => {
    if (verified === undefined) return "--";
    return verified ? "是" : "否";
  };

  return (
    <>
      <Drawer
        open={open}
        direction="right"
        shouldScaleBackground
        onClose={() => {
          setOpen(false);
        }}
      >
        <DrawerTrigger asChild>
          <span
            className="cursor-pointer text-[#2962FF] hover:underline"
            onClick={handleOpenDrawer}
          >
            {userId ? userId.slice(-6) : "--"}
          </span>
        </DrawerTrigger>
        <DrawerContent className="left-auto right-0 top-0 mt-0 rounded-none">
          <div className="flex h-full w-[400px] flex-col bg-white p-4">
            {isLoading ? (
              <div className="flex size-full items-center justify-center">
                <Loading color="primary" />
              </div>
            ) : (
              <>
                <Description className="pl-4">
                  <DescriptionTitle
                    className="!bg-transparent !pl-0"
                    title="所属用户信息"
                  />
                  {userInfo ? (
                    <DescriptionContent>
                      <DescriptionItem label="注册时间">
                        {userInfo.user?.createAt
                          ? toFriendlyTimeFormat(userInfo.user.createAt, {
                              unit: "day",
                              length: 30,
                            })
                          : "--"}
                      </DescriptionItem>
                      <DescriptionItem label="手机号">
                        {getFormattedPhoneNumber({
                          dialingPrefix: userInfo.user?.dialingPrefix,
                          phone: userInfo.user?.phone,
                        })}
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
                                  className="mx-[2px]"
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
                            className="cursor-pointer text-blue-500"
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
                <div className="mr-4 mt-auto flex justify-end">
                  <Button
                    className="!rounded-lg"
                    color="primary"
                    onClick={() => {
                      setOpen(false);
                    }}
                    size="sm"
                  >
                    关闭
                  </Button>
                </div>
              </>
            )}
          </div>
        </DrawerContent>
      </Drawer>
      {IpModalComponent}
    </>
  );
}

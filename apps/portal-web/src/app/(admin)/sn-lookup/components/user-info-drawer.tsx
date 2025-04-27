"use client";

import { useState } from "react";

import {
  formatTime,
  getFormattedPhoneNumber,
  toFriendlyTimeFormat,
} from "@repo/ts-utils/helpers";
import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@repo/ui/description";
import { Drawer } from "@repo/ui/drawer";
import { Loading } from "@repo/ui/loading";

import { type CardsInfo, getUserInfo } from "@/app/(admin)/sn-lookup/action";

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
        end
        onClickOverlay={() => {
          setOpen(false);
        }}
        open={open}
        side={
          <div className="flex flex-col h-full bg-white p-4 w-[400px]">
            {isLoading ? (
              <div className="flex justify-center items-center w-full h-full">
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
                    <div className="flex justify-center items-center min-h-40">
                      无数据
                    </div>
                  )}
                </Description>
                <div className="mt-auto flex justify-end mr-4">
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
        }
        sideClassName="z-[50]"
      >
        <span
          className="text-[#2962FF] cursor-pointer hover:underline"
          onClick={handleOpenDrawer}
        >
          {userId ? userId.slice(-6) : "--"}
        </span>
      </Drawer>
      {IpModalComponent}
    </>
  );
}

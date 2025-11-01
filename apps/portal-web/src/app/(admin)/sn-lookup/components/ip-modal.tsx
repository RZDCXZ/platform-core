"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { useState } from "react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { BaseDialog } from "@/components/dialog";
import { Spin } from "@/components/loading";

export interface IpInfo {
  ip: string;
  ip_number: string;
  ip_version: string;
  country_name: string;
  country_code2: string;
  isp: string;
  response_code: string;
  response_message: string;
}

interface IpModalProps {
  isOpen: boolean;
  onClose: () => void;
  ipInfo: IpInfo | null;
}

export function IpModal({ isOpen, onClose, ipInfo }: IpModalProps) {
  const copyAndClose = () => {
    if (ipInfo) {
      copyToClipboard(JSON.stringify(ipInfo));
      onClose();
    }
  };

  return (
    <BaseDialog
      open={isOpen}
      onOpenChange={onClose}
      title="详情"
      buttons={{
        showCancel: true,
        cancelText: "复制并关闭",
        onCancel: copyAndClose,
      }}
      classNames={{
        content: "!p-0",
        body: "p-5",
      }}
    >
      <Spin spinning={!ipInfo}>
        <Description>
          <DescriptionContent className="flex flex-col gap-6">
            {Object.entries(ipInfo || {}).map(([key, value]) => (
              <DescriptionItem key={key} label={key}>
                {typeof value === "object"
                  ? JSON.stringify(value)
                  : String(value)}
              </DescriptionItem>
            ))}
          </DescriptionContent>
        </Description>
      </Spin>
    </BaseDialog>
  );
}

export function useIpModal() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ipInfo, setIpInfo] = useState<IpInfo | null>(null);

  const handleIpClick = (ip: string) => {
    setIsModalOpen(true);
    fetch(`https://api.iplocation.net/?ip=${ip}`, { method: "GET" })
      .then((res) => res.json())
      .then((data) => {
        setIpInfo(data as IpInfo);
      })
      .catch((error) => {
        console.error("获取IP信息失败:", error);
      });
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIpInfo(null);
  };

  return {
    isModalOpen,
    ipInfo,
    handleIpClick,
    closeModal,
    IpModalComponent: (
      <IpModal ipInfo={ipInfo} isOpen={isModalOpen} onClose={closeModal} />
    ),
  };
}

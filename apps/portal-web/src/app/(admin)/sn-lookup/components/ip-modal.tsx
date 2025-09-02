"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { X } from "lucide-react";
import { useState } from "react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="!p-0">
        <DialogHeader className="border-border border-b px-5 py-4">
          <DialogTitle className="text-foreground/80 text-sm">详情</DialogTitle>
        </DialogHeader>
        <DialogBody className="p-0">
          <Description>
            <DescriptionContent className="flex flex-col gap-6 px-5 pb-5">
              {ipInfo ? (
                Object.entries(ipInfo).map(([key, value]) => (
                  <DescriptionItem key={key} label={key}>
                    {typeof value === "object"
                      ? JSON.stringify(value)
                      : String(value)}
                  </DescriptionItem>
                ))
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Loading />
                </div>
              )}
            </DescriptionContent>
          </Description>
        </DialogBody>
        <DialogFooter className="border-border border-t px-5 py-3">
          <Button
            variant="outline"
            className="rounded-lg text-sm font-medium"
            onClick={copyAndClose}
          >
            <X size={14} />
            复制并关闭
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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

'use client';

import { useState } from 'react';

import { copyToClipboard } from '@repo/ts-utils/helpers';
import { Button } from '@repo/ui/button';
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from '@repo/ui/description';
import { X } from '@repo/ui/icons';
import { Modal, ModalBody, ModalHeader, ModalActions } from '@repo/ui/modal';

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
    <Modal className="relative !p-0" open={isOpen}>
      <ModalHeader className="!text-[16px] p-6 !mb-4 flex justify-between items-center sticky top-0 bg-white z-10">
        详情
        <X className="h-4 w-4 cursor-pointer" onClick={onClose} />
      </ModalHeader>
      <ModalBody className="px-6 pb-6">
        <Description>
          <DescriptionContent>
            {ipInfo
              ? Object.entries(ipInfo).map(([key, value]) => (
                  <DescriptionItem key={key} label={key}>
                    {typeof value === 'object'
                      ? JSON.stringify(value)
                      : String(value)}
                  </DescriptionItem>
                ))
              : null}
          </DescriptionContent>
        </Description>
      </ModalBody>
      <ModalActions className="!justify-start px-6 pb-6">
        <Button
          className="w-[100px] !h-[32px] !min-h-[32px] !rounded-lg !text-[12px]"
          color="neutral"
          onClick={copyAndClose}
        >
          复制并关闭
        </Button>
      </ModalActions>
    </Modal>
  );
}

export function useIpModal() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ipInfo, setIpInfo] = useState<IpInfo | null>(null);

  const handleIpClick = (ip: string) => {
    setIsModalOpen(true);
    fetch(`https://api.iplocation.net/?ip=${ip}`, { method: 'GET' })
      .then((res) => res.json())
      .then((data) => {
        setIpInfo(data as IpInfo);
      })
      .catch((error) => {
        // eslint-disable-next-line no-console -- 仅用于调试，记录API错误信息
        console.error('获取IP信息失败:', error);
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

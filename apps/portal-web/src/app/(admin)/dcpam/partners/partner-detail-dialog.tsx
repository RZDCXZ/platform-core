"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { Copy } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { BaseDialog } from "@/components/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Partner } from "@/features/partner";
import { useToast } from "@/hooks/use-toast";

interface PartnerDetailDialogProps {
  partner: Partner | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function PartnerDetailDialog({
  partner,
  open,
  onOpenChange,
}: PartnerDetailDialogProps) {
  const toaster = useToast();
  if (!partner) return null;

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="查看企业详细信息"
    >
      <Description>
        <DescriptionContent className="gap-7">
          <DescriptionItem label="企业名称">
            <div className="break-all text-sm">{partner.name || "--"}</div>
          </DescriptionItem>
          <DescriptionItem label="企业ID">
            <div className="flex items-center gap-2">
              <div className="break-all text-sm">{partner.id}</div>
              <Tooltip>
                <TooltipTrigger asChild className="flex items-center">
                  <Copy
                    className="text-primary size-4 cursor-pointer"
                    onClick={() => {
                      copyToClipboard(partner.id);
                      toaster.success("ID已复制到剪贴板");
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent>复制</TooltipContent>
              </Tooltip>
            </div>
          </DescriptionItem>
          <DescriptionItem label="企业全称">
            <div className="break-all text-sm">{partner.fullName || "--"}</div>
          </DescriptionItem>
          <DescriptionItem label="命名空间">
            {partner.loginNsKey || "--"}
          </DescriptionItem>
          <DescriptionItem label="登录邮箱域">
            {partner.loginEmailDomain || "--"}
          </DescriptionItem>
          <DescriptionItem label="企业联系人">
            {partner.contactName || "--"}
          </DescriptionItem>
          <DescriptionItem label="联系方式">
            {partner.contactNum || "--"}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </BaseDialog>
  );
}

export { PartnerDetailDialog };

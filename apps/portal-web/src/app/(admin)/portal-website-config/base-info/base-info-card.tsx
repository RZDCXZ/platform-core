"use client";

import logoImg from "@/assets/images/logo/logo.svg";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FilePreview } from "@/components/file-preview";
import { Card, CardContent } from "@/components/ui/card";
import type { PortalBaseInfo } from "@/features/portal-website-config";

interface IPortalBaseInfoProps {
  baseInfo?: PortalBaseInfo | null;
}

export function PortalBaseInfoCard({ baseInfo }: IPortalBaseInfoProps) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- safe to assume
  const logoUrl = baseInfo?.logo || (logoImg.src as string);
  return (
    <Card className="h-[260px] w-[360px] rounded border-[0.5px] p-5">
      <CardContent className="p-0">
        <Description>
          <DescriptionContent className="flex flex-col gap-6">
            <DescriptionItem key="1" label="logo">
              <FilePreview
                file={logoUrl}
                className="h-[48px] w-[144px] rounded"
                fileThumbnailClassName="object-contain"
                filePreviewClassName="object-contain"
              />
            </DescriptionItem>
            <DescriptionItem key="2" label="联系电话">
              <p data-cy="base-info-contact">{baseInfo?.contactNum || "--"}</p>
            </DescriptionItem>
            <DescriptionItem key="3" label="欢迎语">
              <p data-cy="base-info-welcome ">
                {baseInfo?.welcomeMessage || "--"}
              </p>
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardContent>
    </Card>
  );
}

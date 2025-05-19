"use client";

import { FilePreview } from "@repo/ui/file-preview";
import React from "react";

import logoImg from "@/assets/images/logo/logo.svg";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Card, CardContent } from "@/components/ui/card";
import type { PortalBaseInfo } from "@/features/portal-website-config";

interface IPortalBaseInfoProps {
  baseInfo?: PortalBaseInfo | null;
}

export function PortalBaseInfoCard({ baseInfo }: IPortalBaseInfoProps) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- safe to assume
  const logoUrl = baseInfo?.logo || (logoImg.src as string);
  return (
    <Card>
      <CardContent>
        <Description>
          <DescriptionContent className="lg:grid-cols-2">
            <DescriptionItem key="1" label="logo:">
              <FilePreview file={logoUrl} thumbnailFit="contain" />
            </DescriptionItem>
            <DescriptionItem key="2" label="联系电话:">
              <p className="mt-2 text-gray-500" data-cy="base-info-contact">
                {baseInfo?.contactNum || "--"}
              </p>
            </DescriptionItem>
            <DescriptionItem key="3" label="欢迎语:">
              <p className="mt-2 text-gray-500" data-cy="base-info-welcome">
                {baseInfo?.welcomeMessage || "--"}
              </p>
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardContent>
    </Card>
  );
}

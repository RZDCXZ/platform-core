"use client";

import { PhoneCall } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FilePreview } from "@/components/file-preview";
import { Card, CardContent } from "@/components/ui/card";
import type { Partner } from "@/features/partner";

function InfoDetail({ info }: { info: Partner | undefined }) {
  return (
    <Card className="border-border w-[360px] rounded border-[0.5px] py-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
      <CardContent className="px-5">
        <Description>
          <DescriptionContent>
            <DescriptionItem key="1" label="企业全称:">
              <div className="flex items-center justify-start gap-x-[14px] text-[#1E2328]">
                {info?.fullName || "--"}
              </div>
            </DescriptionItem>
            <DescriptionItem key="2" label="统一社会信用代码:">
              <div className="flex items-center justify-start gap-x-[14px] text-[#1E2328]">
                {info?.usciCode || "--"}
              </div>
            </DescriptionItem>
            <DescriptionItem key="3" label="企业联系人:">
              <div className="flex items-center justify-start gap-x-[14px] text-[#1E2328]">
                <span>{info?.contactName || "--"}</span>
              </div>
            </DescriptionItem>
            <DescriptionItem key="4" label="企业联系方式:">
              <div className="flex items-center justify-start gap-x-[14px] text-[#2CADE4]">
                <div className="flex items-center justify-start gap-x-[6px]">
                  <PhoneCall style={{ width: 14, height: 14 }} />
                  <span>{info?.contactNum || "--"}</span>
                </div>
              </div>
            </DescriptionItem>
            <DescriptionItem key="5" label="营业执照:">
              {info?.licensePic ? (
                <FilePreview
                  file={info.licensePic}
                  className="h-[180px] w-[250px]"
                  fileThumbnailClassName="![width:auto] ![height:auto] object-contain！"
                />
              ) : (
                <p className="text-base-content/80 text-sm">暂无</p>
              )}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardContent>
    </Card>
  );
}

export { InfoDetail };

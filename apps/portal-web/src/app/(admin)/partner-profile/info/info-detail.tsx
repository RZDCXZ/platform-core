'use client';
import { Card, CardBody } from '@repo/ui/cards';
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from '@repo/ui/description';
import { FilePreview } from '@repo/ui/file-preview';
import { PhoneCall } from '@repo/ui/icons';

import type { Partner } from '@/features/partner';

function InfoDetail({ info }: { info: Partner | undefined }) {
  return (
    <Card>
      <CardBody>
        <Description>
          <DescriptionContent className="lg:grid-cols-2">
            <DescriptionItem key="1" label="企业全称:">
              {info?.fullName || '--'}
            </DescriptionItem>
            <DescriptionItem key="2" label="统一社会信用代码:">
              {info?.usciCode || '--'}
            </DescriptionItem>
            <DescriptionItem key="3" label="企业联系人:">
              <div className="flex justify-start items-center gap-x-[14px]">
                <span>{info?.contactName || '--'}</span>
                <div className="flex justify-start items-center gap-x-[6px] text-black/35">
                  <PhoneCall />
                  <span>{info?.contactNum || '--'}</span>
                </div>
              </div>
            </DescriptionItem>
            <DescriptionItem key="4" label="营业执照:">
              {info?.licensePic ? (
                <FilePreview
                  file={info.licensePic}
                  thumbnailClassName="!w-48 !h-fit"
                />
              ) : (
                <p className="text-sm text-base-content/80">暂无</p>
              )}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardBody>
    </Card>
  );
}

export { InfoDetail };

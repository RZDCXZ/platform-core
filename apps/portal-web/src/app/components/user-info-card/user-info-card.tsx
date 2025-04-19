import { Avatar } from '@repo/ui/avatar';
import { Card, CardBody } from '@repo/ui/cards';
import { cn } from '@repo/ui/helpers';
import { Building2, PencilLine } from '@repo/ui/icons';
import Link from 'next/link';

import dayjs from '@/dayjs-config';
import { routes } from '@/lib/routes';

interface UserInfoCardProps {
  className?: string;
  welcome: string;
  avatar: string;
  name: string;
  scope: string;
  canEdit?: boolean;
}

export function UserInfoCard({
  className,
  welcome,
  avatar,
  name,
  scope,
  canEdit,
}: UserInfoCardProps) {
  return (
    <Card
      bordered={false}
      className={cn('bg-base-100 border-none', className)}
      data-cy="user-info-card"
    >
      <CardBody className="!gap-[20px] !py-[24px] !px-[32px]">
        <div className="flex justify-between items-start">
          <div className="flex justify-start gap-[16px] items-stretch">
            <Avatar shape="circle" size={56} src={avatar} />
            <div className="flex flex-col gap-2">
              <div className="text-lg font-[600] text-base-content/85">
                {name}
              </div>
              <div className="text-black/35 flex items-center dark:text-base-content/35">
                <Building2 className="inline-block mr-2" width={16} />
                <span className="text-[14px]">{scope}</span>
              </div>
            </div>
          </div>
          {canEdit ? (
            <Link href={routes.apps.personal.profile.edit.path}>
              <PencilLine className="text-2xl text-[#1677FF]" />
            </Link>
          ) : null}
        </div>
        <div>
          <div className="text-[24px] font-[600] leading-6 text-base-content/85">
            {welcome}
          </div>
          <div className="text-black/85 text-[14px] mt-[16px] top-1 dark:text-base-content/85">
            <span>{dayjs().format('YYYY 年 M 月 D 日  dddd')}</span>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

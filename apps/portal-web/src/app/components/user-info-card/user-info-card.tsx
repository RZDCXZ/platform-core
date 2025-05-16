import { Card, CardBody } from "@repo/ui/cards";
import { cn } from "@repo/ui/helpers";
import { Building2, PencilLine } from "@repo/ui/icons";
import Link from "next/link";

import { Avatar, AvatarImage } from "@/components/ui/avatar";
import dayjs from "@/dayjs-config";
import { routes } from "@/lib/route";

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
      className={cn("bg-base-100 border-none", className)}
      data-cy="user-info-card"
    >
      <CardBody className="!gap-[20px] !px-[32px] !py-[24px]">
        <div className="flex items-start justify-between">
          <div className="flex items-stretch justify-start gap-[16px]">
            <Avatar className="size-[56px]">
              <AvatarImage src={avatar} alt="avatar" />
            </Avatar>
            <div className="flex flex-col gap-2">
              <div className="text-base-content/85 text-lg font-[600]">
                {name}
              </div>
              <div className="dark:text-base-content/35 flex items-center text-black/35">
                <Building2 className="mr-2 inline-block" width={16} />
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
          <div className="text-base-content/85 text-[24px] font-[600] leading-6">
            {welcome}
          </div>
          <div className="dark:text-base-content/85 top-1 mt-[16px] text-[14px] text-black/85">
            <span>{dayjs().format("YYYY 年 M 月 D 日  dddd")}</span>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

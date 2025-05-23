import { BriefcaseBusiness, PenLine } from "lucide-react";
import Link from "next/link";

import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import dayjs from "@/dayjs-config";
import { routes } from "@/lib/route";
import { cn } from "@/lib/utils";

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
      className={cn("rounded-lg border-[0.5px] p-5", className)}
      data-cy="user-info-card"
    >
      <CardContent className="flex flex-col gap-[20px] p-0">
        <div className="flex items-start justify-between">
          <div className="flex items-stretch justify-start gap-[20px]">
            <Avatar className="size-[64px]">
              <AvatarImage src={avatar} alt="avatar" />
            </Avatar>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="text-2xl font-medium leading-8">{name}</div>
                {canEdit ? (
                  <Link href={routes.apps.personal.profile.edit.path}>
                    <PenLine className="text-primary text-xl" />
                  </Link>
                ) : null}
              </div>
              <div className="text-foreground/60 flex items-center gap-2">
                <BriefcaseBusiness
                  className="inline-block"
                  width={16}
                  height={16}
                />
                <span className="text-sm leading-[20px]">{scope}</span>
              </div>
            </div>
          </div>
        </div>
        <Separator className="h-[0.5px]! bg-card-foreground/20" />
        <div className="flex flex-col gap-2">
          <div className="text-lg font-medium leading-7">{welcome}</div>
          <div className="text-foreground/80 text-sm leading-[20px]">
            <span>{dayjs().format("YYYY年M月D日  dddd")}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import { Building2, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

import { Avatar, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthContext } from "@/contexts/auth";
import { routes } from "@/lib/route";

interface UserMenuProps {
  className?: string;
  avatar: string;
  name: string;
  scope: string;
}

export function UserMenu({ avatar, name, scope }: UserMenuProps) {
  const { logout } = useAuthContext();
  const navigate = useRouter();

  const onLogout = async () => {
    await logout();
    navigate.push(routes.pages.auth.login);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <div className="flex cursor-pointer items-center gap-[6px]">
          <Avatar className="size-[24px]">
            <AvatarImage src={avatar} alt="avatar" />
          </Avatar>
          <span className="text-base-content/85 inline-flex items-center text-[14px] leading-none">
            {name}
          </span>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>
          <div className="flex items-center gap-4 p-2">
            <Avatar className="size-[56px]">
              <AvatarImage src={avatar} alt="avatar" />
            </Avatar>
            <div>
              <div className="text-base-content/85 mb-2 text-[24px] font-semibold">
                {name}
              </div>
              <div className="dark:text-base-content/35 flex items-center text-[14px] text-black/35">
                <Building2 className="mr-1 inline-block" width={16} />
                <span className="whitespace-nowrap text-[14px]">{scope}</span>
              </div>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() => {
              navigate.push(routes.apps.personal.index.path);
            }}
          >
            <div className="text-base-content/85 text-[14px]">个人信息</div>
            <DropdownMenuShortcut>
              <ChevronRight className="inline-block" />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              navigate.push(routes.apps.personal.password.index.path);
            }}
          >
            <div className="text-base-content/85 text-[14px]">修改密码</div>
            <DropdownMenuShortcut>
              <ChevronRight className="inline-block" />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout}>
          <div className="text-error/85" data-cy="logout">
            退出登录
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

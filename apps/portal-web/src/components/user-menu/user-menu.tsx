"use client";

import { Avatar } from "@repo/ui/avatar";
import { Divider } from "@repo/ui/divider";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
} from "@repo/ui/dropdown";
import { cn } from "@repo/ui/helpers";
import { Building2, ChevronRight } from "@repo/ui/icons";
import { useRouter } from "next/navigation";

import { useAuthContext } from "@/contexts/auth";
import { routes } from "@/lib/route";

interface UserMenuProps {
  className?: string;
  avatar: string;
  name: string;
  scope: string;
}

export function UserMenu({ className, avatar, name, scope }: UserMenuProps) {
  const { logout } = useAuthContext();
  const navigate = useRouter();

  const onLogout = async () => {
    await logout();
    navigate.push(routes.pages.auth.login);
  };

  return (
    <Dropdown
      className={cn("", className)}
      data-cy="user-menu"
      end
      vertical="bottom"
    >
      <DropdownToggle button={false} color="ghost">
        <div className="flex cursor-pointer items-center gap-[6px]">
          <Avatar shape="circle" size={24} src={avatar} />
          <span className="text-base-content/85 inline-flex items-center text-[14px] leading-none">
            {name}
          </span>
        </div>
      </DropdownToggle>

      <DropdownMenu className="!top-12 flex flex-col justify-between gap-1">
        <DropdownItem anchor={false}>
          <div className="flex items-center gap-4 p-2">
            <Avatar shape="circle" size={56} src={avatar} />
            <div>
              <div className="text-base-content/85 mb-2 text-[24px] font-[600]">
                {name}
              </div>
              <div className="dark:text-base-content/35 flex items-center text-[14px] text-black/35">
                <Building2 className="mr-1 inline-block" width={16} />
                <span className="whitespace-nowrap text-[14px]">{scope}</span>
              </div>
            </div>
          </div>
        </DropdownItem>

        <Divider className="!my-1.5" />

        <DropdownItem anchor={false} className="!mb-2">
          <div
            className="flex items-center justify-between"
            onClick={() => {
              navigate.push(routes.apps.personal.index.path);
            }}
          >
            <div className="text-base-content/85 text-[14px]">个人信息</div>
            <ChevronRight className="inline-block" />
          </div>
        </DropdownItem>

        <DropdownItem anchor={false} className="mb-2">
          <div
            className="flex items-center justify-between"
            onClick={() => {
              navigate.push(routes.apps.personal.password.index.path);
            }}
          >
            <div className="text-base-content/85 text-[14px]">修改密码</div>
            <ChevronRight className="inline-block" />
          </div>
        </DropdownItem>

        <Divider className="!my-1.5" />

        <DropdownItem anchor={false} className="text-error flex items-center">
          <div className="text-error/85" data-cy="logout" onClick={onLogout}>
            退出登录
          </div>
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}

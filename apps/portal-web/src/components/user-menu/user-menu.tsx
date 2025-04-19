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
import { routes } from "@/lib/routes";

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
        <div className="flex items-center gap-[6px] cursor-pointer">
          <Avatar shape="circle" size={24} src={avatar} />
          <span className="text-[14px] text-base-content/85 leading-none inline-flex items-center">
            {name}
          </span>
        </div>
      </DropdownToggle>

      <DropdownMenu className="!top-12 flex flex-col justify-between gap-1">
        <DropdownItem anchor={false}>
          <div className="flex items-center gap-4 p-2">
            <Avatar shape="circle" size={56} src={avatar} />
            <div>
              <div className="font-[600] text-[24px] text-base-content/85 mb-2">
                {name}
              </div>
              <div className="text-[14px] text-black/35 flex items-center dark:text-base-content/35">
                <Building2 className="inline-block mr-1" width={16} />
                <span className="text-[14px] whitespace-nowrap">{scope}</span>
              </div>
            </div>
          </div>
        </DropdownItem>

        <Divider className="!my-1.5" />

        <DropdownItem anchor={false} className="!mb-2">
          <div
            className="flex justify-between items-center"
            onClick={() => {
              navigate.push(routes.apps.personal.index.path);
            }}
          >
            <div className="text-[14px] text-base-content/85">个人信息</div>
            <ChevronRight className="inline-block" />
          </div>
        </DropdownItem>

        <DropdownItem anchor={false} className="mb-2">
          <div
            className="flex justify-between items-center"
            onClick={() => {
              navigate.push(routes.apps.personal.password.index.path);
            }}
          >
            <div className="text-[14px] text-base-content/85">修改密码</div>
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

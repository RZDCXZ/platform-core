"use client";

import { useApplicationContext } from "@/contexts/application";

import { Leftbar } from "./slots/leftbar";
import { Topbar } from "./slots/topbar";

interface IAdminLayoutProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- children can be of any type
  children: any;
  leftbar: React.ReactNode;
}

function AdminLayout({ children, leftbar }: IAdminLayoutProps) {
  const { name, scope, darkLogo, lightLogo, avatar } = useApplicationContext();

  return (
    <div className="size-full">
      <div className="flex overflow-hidden">
        <Leftbar darkLogo={darkLogo} lightLogo={lightLogo}>
          {leftbar}
        </Leftbar>
        <div className="main-wrapper overflow-auto">
          <div className="flex h-full flex-col">
            <Topbar avatar={avatar} name={name} scope={scope} />
            <div className="content-wrapper !bg-background !px-[60px]">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;

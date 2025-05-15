"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { useApplicationContext } from "@/contexts/application";
import { useLayoutContext } from "@/contexts/layout";

import { Leftbar } from "./slots/leftbar";
import { Topbar } from "./slots/topbar";

interface IAdminLayoutProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- children can be of any type
  children: any;
  leftbar: React.ReactNode;
}

function AdminLayout({ children, leftbar }: IAdminLayoutProps) {
  const pathname = usePathname();
  const { hideLeftbar, hideMobileLeftbar } = useLayoutContext();
  const { name, scope, darkLogo, lightLogo, avatar } = useApplicationContext();

  useEffect(() => {
    hideMobileLeftbar();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- The dependency array is intentionally left empty to run the effect only on pathname change
  }, [pathname]);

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
      <div
        className="leftbar-backdrop"
        onClick={() => {
          hideLeftbar();
        }}
      />
    </div>
  );
}

export default AdminLayout;
